from enum import Enum
from datetime import datetime
from typing import Optional, Annotated
from pydantic import BaseModel, Field, EmailStr, BeforeValidator

# Converter for MongoDB ObjectId to string
PyObjectId = Annotated[str, BeforeValidator(str)]

class UserRole(str, Enum):
    TENANT = "tenant"
    LANDLORD = "landlord"
    ADMIN = "admin"

class UserBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(..., min_length=10, max_length=15)
    profileImage: Optional[str] = ""
    role: UserRole = UserRole.TENANT
    isVerified: bool = False
    isSuspended: bool = False
    bio: Optional[str] = ""
    companyName: Optional[str] = ""
    preferredCity: Optional[str] = ""
    budget: Optional[float] = None

class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=100)

class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    phone: Optional[str] = Field(None, min_length=10, max_length=15)
    profileImage: Optional[str] = None
    role: Optional[UserRole] = None  # Admin only
    isVerified: Optional[bool] = None  # Admin only
    isSuspended: Optional[bool] = None  # Admin only
    bio: Optional[str] = None
    companyName: Optional[str] = None
    preferredCity: Optional[str] = None
    budget: Optional[float] = None

class PasswordChangeRequest(BaseModel):
    oldPassword: str = Field(..., min_length=6, max_length=100)
    newPassword: str = Field(..., min_length=6, max_length=100)

class UserResponse(BaseModel):
    id: PyObjectId = Field(validation_alias="_id")
    name: str
    email: EmailStr
    phone: str
    profileImage: str
    role: UserRole
    isVerified: bool
    isSuspended: bool
    createdAt: datetime
    bio: Optional[str] = ""
    companyName: Optional[str] = ""
    preferredCity: Optional[str] = ""
    budget: Optional[float] = None

    class Config:
        populate_by_name = True
        json_encoders = {datetime: lambda v: v.isoformat()}

class UserInDB(UserBase):
    id: PyObjectId = Field(default_factory=str, alias="_id")
    password: str  # Hashed password
    createdAt: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
