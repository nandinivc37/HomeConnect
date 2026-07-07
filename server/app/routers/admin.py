from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional
from bson import ObjectId
from app.database import get_collection
from app.models.user import UserResponse, UserRole
from app.models.property import PropertyResponse, OwnerContact
from app.utils.auth import get_current_user, RoleChecker

router = APIRouter(prefix="/api/admin", tags=["Admin"])
admin_required = RoleChecker([UserRole.ADMIN])

@router.get("/stats")
async def get_admin_stats(current_user: UserResponse = Depends(admin_required)):
    """
    Retrieves high-level platform statistics for the Admin dashboard.
    """
    users_collection = get_collection("users")
    properties_collection = get_collection("properties")
    contacts_collection = get_collection("contacts")

    total_users = await users_collection.count_documents({})
    total_landlords = await users_collection.count_documents({"role": "landlord"})
    total_tenants = await users_collection.count_documents({"role": "tenant"})
    pending_landlords = await users_collection.count_documents({"role": "landlord", "isVerified": False})

    total_properties = await properties_collection.count_documents({})
    active_properties = await properties_collection.count_documents({"status": "active"})
    paused_properties = await properties_collection.count_documents({"status": "paused"})
    rented_properties = await properties_collection.count_documents({"status": "rented"})

    total_inquiries = await contacts_collection.count_documents({})

    return {
        "totalUsers": total_users,
        "totalLandlords": total_landlords,
        "totalTenants": total_tenants,
        "pendingLandlords": pending_landlords,
        "totalProperties": total_properties,
        "activeProperties": active_properties,
        "pausedProperties": paused_properties,
        "rentedProperties": rented_properties,
        "totalInquiries": total_inquiries
    }

@router.get("/users", response_model=List[UserResponse])
async def get_admin_users(
    role: Optional[str] = None,
    search: Optional[str] = None,
    current_user: UserResponse = Depends(admin_required)
):
    """
    Lists users in the system with optional role and keyword search filtering.
    """
    users_collection = get_collection("users")
    query = {}
    
    if role:
        query["role"] = role
        
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
            {"phone": {"$regex": search, "$options": "i"}}
        ]
        
    users = await users_collection.find(query).to_list(length=1000)
    return [UserResponse(**u) for u in users]

@router.put("/users/{user_id}/verify", response_model=UserResponse)
async def verify_landlord(
    user_id: str,
    isVerified: bool,
    current_user: UserResponse = Depends(admin_required)
):
    """
    Approves or revokes landlord profile verification status.
    """
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user ID")
        
    users_collection = get_collection("users")
    user = await users_collection.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if user.get("role") != UserRole.LANDLORD:
        raise HTTPException(status_code=400, detail="Only landlord accounts can be verified")
        
    await users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"isVerified": isVerified}}
    )
    
    # Retrieve updated user
    updated_user = await users_collection.find_one({"_id": ObjectId(user_id)})
    return UserResponse(**updated_user)

@router.put("/users/{user_id}/suspend", response_model=UserResponse)
async def suspend_user(
    user_id: str,
    isSuspended: bool,
    current_user: UserResponse = Depends(admin_required)
):
    """
    Toggles suspension state on a user account.
    """
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user ID")
        
    users_collection = get_collection("users")
    user = await users_collection.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Admins cannot suspend themselves")
        
    await users_collection.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"isSuspended": isSuspended}}
    )
    
    # Retrieve updated user
    updated_user = await users_collection.find_one({"_id": ObjectId(user_id)})
    return UserResponse(**updated_user)

@router.get("/properties", response_model=List[PropertyResponse])
async def get_admin_properties(current_user: UserResponse = Depends(admin_required)):
    """
    Retrieves all properties in the platform with landlord details populated.
    """
    properties_collection = get_collection("properties")
    users_collection = get_collection("users")
    
    properties = await properties_collection.find({}).to_list(length=1000)
    
    resolved_properties = []
    for prop in properties:
        # Map legacy keys to current schema
        if "ownerId" not in prop and "landlordId" in prop:
            prop["ownerId"] = prop["landlordId"]
        if "rent" not in prop and "price" in prop:
            prop["rent"] = prop["price"]
        if "bedrooms" not in prop and "beds" in prop:
            prop["bedrooms"] = prop["beds"]
        if "bathrooms" not in prop and "baths" in prop:
            prop["bathrooms"] = prop["baths"]
        if "propertyType" not in prop and "type" in prop:
            prop["propertyType"] = prop["type"]
            
        # Fill fallbacks for missing fields in legacy listings
        if "deposit" not in prop:
            prop["deposit"] = prop.get("rent", 0.0) * 2
        if "city" not in prop:
            prop["city"] = "Unknown"
        if "state" not in prop:
            prop["state"] = "Unknown"
        if "country" not in prop:
            prop["country"] = "India"
        if "pincode" not in prop:
            prop["pincode"] = "000000"
        if "latitude" not in prop:
            prop["latitude"] = 0.0
        if "longitude" not in prop:
            prop["longitude"] = 0.0
        if "balcony" not in prop:
            prop["balcony"] = 0
        if "parking" not in prop:
            prop["parking"] = False
        if "furnished" not in prop:
            prop["furnished"] = "unfurnished"
        if "petFriendly" not in prop:
            prop["petFriendly"] = False
        if "availableFrom" not in prop:
            prop["availableFrom"] = "2026-01-01"
        if "amenities" not in prop:
            prop["amenities"] = []
        if "views" not in prop:
            prop["views"] = 0

        owner_id = prop.get("ownerId")
        owner_details = None
        if owner_id:
            try:
                owner = await users_collection.find_one({"_id": ObjectId(owner_id) if isinstance(owner_id, str) else owner_id})
                if owner:
                    owner_details = OwnerContact(
                        name=owner.get("name", ""),
                        email=owner.get("email", ""),
                        phone=owner.get("phone", "")
                    )
            except Exception:
                pass
        prop["owner"] = owner_details
        
        try:
            resolved_properties.append(PropertyResponse(**prop))
        except Exception as e:
            # Skip invalid listings and log the warning
            import logging
            logging.warning(f"Skipping serialization of invalid property ID {prop.get('_id')}: {e}")
        
    return resolved_properties

@router.delete("/properties/{property_id}", status_code=status.HTTP_200_OK)
async def delete_property_by_admin(
    property_id: str,
    current_user: UserResponse = Depends(admin_required)
):
    """
    Deletes a property listing and all related inquiries and favorites.
    """
    if not ObjectId.is_valid(property_id):
        raise HTTPException(status_code=400, detail="Invalid property ID")
        
    properties_collection = get_collection("properties")
    prop = await properties_collection.find_one({"_id": ObjectId(property_id)})
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
        
    # Delete listing
    await properties_collection.delete_one({"_id": ObjectId(property_id)})
    
    # Delete from favorites
    favorites_collection = get_collection("favorites")
    await favorites_collection.delete_many({"propertyId": ObjectId(property_id)})
    
    # Delete from contacts
    contacts_collection = get_collection("contacts")
    await contacts_collection.delete_many({"propertyId": ObjectId(property_id)})
    
    return {"message": "Property deleted successfully"}
