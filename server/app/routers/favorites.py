from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from bson import ObjectId
from datetime import datetime
from app.database import get_collection
from app.models.user import UserResponse
from app.models.favorite import FavoriteResponse
from app.utils.auth import get_current_user

router = APIRouter(prefix="/api/favorites", tags=["Favorites"])

@router.post("/{property_id}", status_code=status.HTTP_201_CREATED)
async def add_favorite(property_id: str, current_user: UserResponse = Depends(get_current_user)):
    if not ObjectId.is_valid(property_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid property ID"
        )
        
    properties_collection = get_collection("properties")
    prop = await properties_collection.find_one({"_id": ObjectId(property_id)})
    if not prop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property listing not found"
        )
        
    favorites_collection = get_collection("favorites")
    existing = await favorites_collection.find_one({
        "userId": ObjectId(current_user.id),
        "propertyId": ObjectId(property_id)
    })
    if existing:
        return {"message": "Property already in favorites"}
        
    await favorites_collection.insert_one({
        "userId": ObjectId(current_user.id),
        "propertyId": ObjectId(property_id),
        "createdAt": datetime.utcnow()
    })
    return {"message": "Property added to favorites"}

@router.delete("/{property_id}")
async def remove_favorite(property_id: str, current_user: UserResponse = Depends(get_current_user)):
    if not ObjectId.is_valid(property_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid property ID"
        )
        
    favorites_collection = get_collection("favorites")
    result = await favorites_collection.delete_one({
        "userId": ObjectId(current_user.id),
        "propertyId": ObjectId(property_id)
    })
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Favorite not found"
        )
        
    return {"message": "Property removed from favorites"}

@router.get("", response_model=List[FavoriteResponse])
async def list_favorites(current_user: UserResponse = Depends(get_current_user)):
    favorites_collection = get_collection("favorites")
    
    pipeline = [
        {"$match": {"userId": ObjectId(current_user.id)}},
        {
            "$addFields": {
                "propertyObjectId": {
                    "$cond": {
                        "if": {"$eq": [{"$type": "$propertyId"}, "string"]},
                        "then": {"$toObjectId": "$propertyId"},
                        "else": "$propertyId"
                    }
                }
            }
        },
        {
            "$lookup": {
                "from": "properties",
                "localField": "propertyObjectId",
                "foreignField": "_id",
                "as": "propertyDetails"
            }
        },
        {"$unwind": {
            "path": "$propertyDetails",
            "preserveNullAndEmptyArrays": True
        }}
    ]
    
    cursor = favorites_collection.aggregate(pipeline)
    results = []
    async for doc in cursor:
        prop_details = doc.get("propertyDetails")
        if prop_details:
            owner_id = prop_details.get("ownerId")
            if owner_id:
                users_collection = get_collection("users")
                owner_doc = await users_collection.find_one({"_id": ObjectId(owner_id)})
                if owner_doc:
                    prop_details["owner"] = {
                        "name": owner_doc.get("name"),
                        "email": owner_doc.get("email"),
                        "phone": owner_doc.get("phone")
                    }
        results.append(FavoriteResponse(**doc))
        
    return results
