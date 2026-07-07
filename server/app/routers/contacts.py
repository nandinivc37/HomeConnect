from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from typing import List
from bson import ObjectId
from datetime import datetime
from app.database import get_collection
from app.models.user import UserResponse, UserRole
from app.models.contact import ContactRequestCreate, ContactRequestResponse
from app.utils.auth import get_current_user
from app.utils.email import send_inquiry_email

router = APIRouter(prefix="/api/contacts", tags=["Contacts"])

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_inquiry(
    inquiry: ContactRequestCreate,
    background_tasks: BackgroundTasks,
    current_user: UserResponse = Depends(get_current_user)
):
    if not ObjectId.is_valid(inquiry.propertyId):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid property ID"
        )
        
    properties_collection = get_collection("properties")
    prop = await properties_collection.find_one({"_id": ObjectId(inquiry.propertyId)})
    if not prop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Property listing not found"
        )
        
    # Get landlord details
    landlord_id = prop.get("ownerId")
    if not landlord_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Property listing does not have a valid landlord owner"
        )
        
    users_collection = get_collection("users")
    landlord = await users_collection.find_one({"_id": ObjectId(landlord_id)})
    if not landlord:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Landlord account not found"
        )
        
    # Prevent landlords from messaging themselves
    if str(landlord_id) == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot send inquiries for your own property listings"
        )
        
    # Insert contact request
    contacts_collection = get_collection("contacts")
    new_contact = {
        "tenantId": ObjectId(current_user.id),
        "landlordId": ObjectId(landlord_id),
        "propertyId": ObjectId(inquiry.propertyId),
        "message": inquiry.message,
        "createdAt": datetime.utcnow()
    }
    await contacts_collection.insert_one(new_contact)
    
    # Send inquiry email in background
    send_inquiry_email(
        background_tasks=background_tasks,
        landlord_email=landlord.get("email"),
        landlord_name=landlord.get("name"),
        tenant_name=current_user.name,
        tenant_email=current_user.email,
        tenant_phone=current_user.phone,
        property_title=prop.get("title"),
        message=inquiry.message
    )
    
    return {"message": "Inquiry sent successfully"}

@router.get("/my-inquiries", response_model=List[ContactRequestResponse])
async def list_my_inquiries(current_user: UserResponse = Depends(get_current_user)):
    contacts_collection = get_collection("contacts")
    
    # Determine match criteria based on role
    # Tenants see sent inquiries; Landlords see received inquiries; Admins see all
    if current_user.role == UserRole.TENANT:
        match_filter = {"tenantId": ObjectId(current_user.id)}
    elif current_user.role == UserRole.LANDLORD:
        match_filter = {"landlordId": ObjectId(current_user.id)}
    else:  # Admin
        match_filter = {
            "$or": [
                {"tenantId": ObjectId(current_user.id)},
                {"landlordId": ObjectId(current_user.id)}
            ]
        }
        
    # Build aggregation to populate tenant details and property details
    pipeline = [
        {"$match": match_filter},
        {
            "$addFields": {
                "propertyObjectId": {
                    "$cond": {
                        "if": {"$eq": [{"$type": "$propertyId"}, "string"]},
                        "then": {"$toObjectId": "$propertyId"},
                        "else": "$propertyId"
                    }
                },
                "tenantObjectId": {
                    "$cond": {
                        "if": {"$eq": [{"$type": "$tenantId"}, "string"]},
                        "then": {"$toObjectId": "$tenantId"},
                        "else": "$tenantId"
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
        {
            "$lookup": {
                "from": "users",
                "localField": "tenantObjectId",
                "foreignField": "_id",
                "as": "tenantDetails"
            }
        },
        {"$unwind": {
            "path": "$propertyDetails",
            "preserveNullAndEmptyArrays": True
        }},
        {"$unwind": {
            "path": "$tenantDetails",
            "preserveNullAndEmptyArrays": True
        }},
        {"$sort": {"createdAt": -1}}
    ]
    
    cursor = contacts_collection.aggregate(pipeline)
    results = []
    async for doc in cursor:
        results.append(ContactRequestResponse(**doc))
        
    return results
