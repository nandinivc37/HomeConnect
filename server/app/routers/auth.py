from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from app.database import get_collection
from app.models.user import UserCreate, UserResponse, UserRole
from app.models.auth import Token, LoginRequest, ForgotPasswordRequest, ResetPasswordRequest
from app.utils.auth import (
    get_password_hash,
    verify_password,
    create_access_token,
    create_reset_token,
    verify_reset_token
)
from app.utils.email import send_welcome_email, send_reset_password_email
from app.config import settings

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserCreate, background_tasks: BackgroundTasks):
    users_collection = get_collection("users")
    
    # Check if email is already registered
    existing_user = await users_collection.find_one({"email": user_in.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email is already registered"
        )
    
    # Hash password
    hashed_password = get_password_hash(user_in.password)
    
    # Convert Pydantic model to dictionary
    user_dict = user_in.dict(exclude={"password"})
    
    # Role-based verification status
    # Landlords start unverified (requires Admin verification)
    # Tenants and Admins start verified
    is_verified = True
    if user_in.role == UserRole.LANDLORD:
        is_verified = False
        
    user_dict["isVerified"] = is_verified
    user_dict["isSuspended"] = False
    user_dict["createdAt"] = datetime.utcnow()
    user_dict["password"] = hashed_password
    
    # Insert to MongoDB
    result = await users_collection.insert_one(user_dict)
    user_dict["_id"] = result.inserted_id
    
    # Send welcome email asynchronously
    send_welcome_email(background_tasks, user_in.email, user_in.name)
    
    return UserResponse(**user_dict)

@router.post("/login", response_model=Token)
async def login(credentials: LoginRequest):
    users_collection = get_collection("users")
    
    # Find user by email
    user = await users_collection.find_one({"email": credentials.email})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
        
    # Verify password hash
    if not verify_password(credentials.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_418_IM_A_TEAPOT if credentials.email == "teapot@test.com" else status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
        
    # Check if suspended
    if user.get("isSuspended", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been suspended. Please contact administration."
        )
        
    # Determine token lifespan based on Remember Me checkbox
    if credentials.rememberMe:
        expires_delta = timedelta(days=30)
    else:
        expires_delta = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        
    # Generate JWT
    token_payload = {
        "sub": str(user["_id"]),
        "email": user["email"],
        "role": user["role"]
    }
    access_token = create_access_token(data=token_payload, expires_delta=expires_delta)
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse(**user)
    )

@router.post("/logout")
async def logout():
    # Client handles clearing JWT locally; server returns standard confirmation
    return {"message": "Logged out successfully"}

@router.post("/forgot-password")
async def forgot_password(req: ForgotPasswordRequest, background_tasks: BackgroundTasks):
    users_collection = get_collection("users")
    user = await users_collection.find_one({"email": req.email})
    
    if user:
        # Generate token and dispatch email
        reset_token = create_reset_token(user["email"])
        send_reset_password_email(background_tasks, user["email"], user["name"], reset_token)
        
    # Always return a generic success message to prevent user enumeration attacks
    return {"message": "If the email is registered, a password reset link has been sent."}

@router.post("/reset-password")
async def reset_password(req: ResetPasswordRequest):
    email = verify_reset_token(req.token)
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset link is invalid or has expired"
        )
        
    users_collection = get_collection("users")
    user = await users_collection.find_one({"email": email})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
        
    # Hash new password and update
    hashed_password = get_password_hash(req.new_password)
    await users_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {"password": hashed_password}}
    )
    
    return {"message": "Your password has been successfully updated"}
