from fastapi import APIRouter, Depends, HTTPException, status
from bson import ObjectId
from app.database import get_collection
from app.models.user import UserResponse, UserUpdate, PasswordChangeRequest
from app.utils.auth import get_current_user, verify_password, get_password_hash

router = APIRouter(prefix="/api/users", tags=["Users"])

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: UserResponse = Depends(get_current_user)):
    """
    Returns the currently logged-in user profile.
    """
    return current_user

@router.put("/me", response_model=UserResponse)
async def update_me(
    profile_update: UserUpdate, 
    current_user: UserResponse = Depends(get_current_user)
):
    """
    Updates details for the current user. Role elevation and administrative fields are ignored.
    """
    users_collection = get_collection("users")
    
    # Convert schema to dict, ignoring fields that weren't supplied in request
    update_data = profile_update.dict(exclude_unset=True)
    
    # Restrict users from updating administrative fields via this endpoint
    update_data.pop("role", None)
    update_data.pop("isVerified", None)
    update_data.pop("isSuspended", None)
    
    if not update_data:
        return current_user
        
    await users_collection.update_one(
        {"_id": ObjectId(current_user.id)},
        {"$set": update_data}
    )
    
    # Retrieve updated document
    updated_user = await users_collection.find_one({"_id": ObjectId(current_user.id)})
    return UserResponse(**updated_user)

@router.put("/me/password", status_code=status.HTTP_200_OK)
async def change_password(
    req: PasswordChangeRequest,
    current_user: UserResponse = Depends(get_current_user)
):
    """
    Allows the logged-in user to securely change their password.
    """
    users_collection = get_collection("users")
    
    # Fetch user from DB to verify old password
    user_db = await users_collection.find_one({"_id": ObjectId(current_user.id)})
    if not user_db or not verify_password(req.oldPassword, user_db["password"]):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect current password"
        )
        
    # Hash and save new password
    new_hashed = get_password_hash(req.newPassword)
    await users_collection.update_one(
        {"_id": ObjectId(current_user.id)},
        {"$set": {"password": new_hashed}}
    )
    
    return {"message": "Password changed successfully"}
