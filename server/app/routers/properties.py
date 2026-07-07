from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional
from bson import ObjectId
from datetime import datetime
from app.database import get_collection
from app.models.user import UserResponse, UserRole
from app.models.property import (
    PropertyCreate, PropertyUpdate, PropertyResponse, PropertyInDB, PropertyStatus, PropertyType, FurnishedStatus
)
from app.utils.auth import get_current_user, RoleChecker

router = APIRouter()

@router.post("", response_model=PropertyResponse, status_code=status.HTTP_201_CREATED)
async def create_property(
    payload: PropertyCreate,
    current_user: UserResponse = Depends(RoleChecker([UserRole.LANDLORD, UserRole.ADMIN]))
):
    properties_collection = get_collection("properties")
    
    # Landlords must be verified by admin to post active listings.
    # If they are not verified, force status to PAUSED.
    status_to_save = payload.status
    if current_user.role == UserRole.LANDLORD and not current_user.isVerified:
        status_to_save = PropertyStatus.PAUSED

    # Create DB entry
    db_property = PropertyInDB(
        **payload.model_dump(exclude={"status"}),
        status=status_to_save,
        ownerId=current_user.id,
        views=0,
        createdAt=datetime.utcnow()
    )
    
    insert_data = db_property.model_dump(by_alias=True)
    # Ensure ID is saved as ObjectId in MongoDB
    insert_data["_id"] = ObjectId()
    # Save ownerId as ObjectId to simplify relationships
    insert_data["ownerId"] = ObjectId(current_user.id)
    
    await properties_collection.insert_one(insert_data)
    
    # Read back to return
    created = await properties_collection.find_one({"_id": insert_data["_id"]})
    return PropertyResponse(**created)

@router.get("", response_model=List[PropertyResponse])
async def list_properties(
    city: Optional[str] = Query(None, description="Filter by city"),
    property_type: Optional[PropertyType] = Query(None, alias="propertyType", description="Filter by property type"),
    furnished: Optional[FurnishedStatus] = Query(None, description="Filter by furnishing status"),
    min_price: Optional[float] = Query(None, alias="minPrice", description="Minimum rent price"),
    max_price: Optional[float] = Query(None, alias="maxPrice", description="Maximum rent price"),
    bedrooms: Optional[int] = Query(None, description="Number of bedrooms"),
    bathrooms: Optional[int] = Query(None, description="Number of bathrooms"),
    status: Optional[PropertyStatus] = Query(PropertyStatus.ACTIVE, description="Filter by status (default: active)")
):
    properties_collection = get_collection("properties")
    
    # Build match stage query
    match_query = {}
    
    if city:
        # Case insensitive match
        match_query["city"] = {"$regex": f"^{city.strip()}$", "$options": "i"}
    if property_type:
        match_query["propertyType"] = property_type.value
    if furnished:
        match_query["furnished"] = furnished.value
    if bedrooms is not None:
        match_query["bedrooms"] = bedrooms
    if bathrooms is not None:
        match_query["bathrooms"] = bathrooms
        
    # Rent range
    rent_query = {}
    if min_price is not None:
        rent_query["$gte"] = min_price
    if max_price is not None:
        rent_query["$lte"] = max_price
    if rent_query:
        match_query["rent"] = rent_query
        
    if status:
        match_query["status"] = status.value

    # Build aggregation pipeline to lookup owner verification status
    pipeline = [
        {"$match": match_query},
        # Safe cast ownerId to ObjectId for the lookup
        {
            "$addFields": {
                "ownerObjectId": {
                    "$cond": {
                        "if": {"$eq": [{"$type": "$ownerId"}, "string"]},
                        "then": {"$toObjectId": "$ownerId"},
                        "else": "$ownerId"
                    }
                }
            }
        },
        {
            "$lookup": {
                "from": "users",
                "localField": "ownerObjectId",
                "foreignField": "_id",
                "as": "owner"
            }
        },
        {"$unwind": "$owner"}
    ]
    
    # For active public searches, verify landlord is approved and not suspended
    if status == PropertyStatus.ACTIVE:
        pipeline.append({
            "$match": {
                "owner.isVerified": True,
                "owner.isSuspended": False
            }
        })
        
    # Sort by newest listings
    pipeline.append({"$sort": {"createdAt": -1}})
    
    cursor = properties_collection.aggregate(pipeline)
    results = []
    async for doc in cursor:
        results.append(PropertyResponse(**doc))
        
    return results

@router.get("/my-listings", response_model=List[PropertyResponse])
async def list_my_listings(
    current_user: UserResponse = Depends(RoleChecker([UserRole.LANDLORD, UserRole.ADMIN]))
):
    properties_collection = get_collection("properties")
    
    # Query owned listings
    query = {
        "$or": [
            {"ownerId": current_user.id},
            {"ownerId": ObjectId(current_user.id)}
        ]
    }
    
    cursor = properties_collection.find(query).sort("createdAt", -1)
    results = []
    async for doc in cursor:
        results.append(PropertyResponse(**doc))
        
    return results

@router.get("/{id}", response_model=PropertyResponse)
async def get_property_by_id(id: str):
    if not ObjectId.is_valid(id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid property ID"
        )
        
    properties_collection = get_collection("properties")
    
    # Increment views
    await properties_collection.update_one(
        {"_id": ObjectId(id)},
        {"$inc": {"views": 1}}
    )
    
    # Find property
    doc = await properties_collection.find_one({"_id": ObjectId(id)})
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property listing not found"
        )
        
    # Lookup owner details to populate contact info
    owner_id = doc.get("ownerId")
    if owner_id:
        users_collection = get_collection("users")
        owner_doc = await users_collection.find_one({"_id": ObjectId(owner_id)})
        if owner_doc:
            doc["owner"] = {
                "name": owner_doc.get("name"),
                "email": owner_doc.get("email"),
                "phone": owner_doc.get("phone")
            }
            
    return PropertyResponse(**doc)

@router.put("/{id}", response_model=PropertyResponse)
async def update_property(
    id: str,
    payload: PropertyUpdate,
    current_user: UserResponse = Depends(RoleChecker([UserRole.LANDLORD, UserRole.ADMIN]))
):
    if not ObjectId.is_valid(id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid property ID"
        )
        
    properties_collection = get_collection("properties")
    existing = await properties_collection.find_one({"_id": ObjectId(id)})
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property listing not found"
        )
        
    # Check permissions (must be owner or admin)
    existing_owner_id = str(existing.get("ownerId"))
    if current_user.role != UserRole.ADMIN and existing_owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to modify this listing"
        )
        
    # Landlords must be verified by admin to post active listings.
    update_data = payload.model_dump(exclude_unset=True)
    if "status" in update_data:
        if current_user.role == UserRole.LANDLORD and not current_user.isVerified:
            update_data["status"] = PropertyStatus.PAUSED.value
            
    if not update_data:
        return PropertyResponse(**existing)
        
    await properties_collection.update_one(
        {"_id": ObjectId(id)},
        {"$set": update_data}
    )
    
    updated_doc = await properties_collection.find_one({"_id": ObjectId(id)})
    return PropertyResponse(**updated_doc)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_property(
    id: str,
    current_user: UserResponse = Depends(RoleChecker([UserRole.LANDLORD, UserRole.ADMIN]))
):
    if not ObjectId.is_valid(id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid property ID"
        )
        
    properties_collection = get_collection("properties")
    existing = await properties_collection.find_one({"_id": ObjectId(id)})
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property listing not found"
        )
        
    # Check permissions
    existing_owner_id = str(existing.get("ownerId"))
    if current_user.role != UserRole.ADMIN and existing_owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to delete this listing"
        )
        
    # Delete from properties
    await properties_collection.delete_one({"_id": ObjectId(id)})
    
    # Also delete any associated favorites (Phase 3 cleanup)
    favorites_collection = get_collection("favorites")
    await favorites_collection.delete_many({"propertyId": id})
    
    return None
