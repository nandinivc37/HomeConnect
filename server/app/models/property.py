from enum import Enum
from datetime import datetime
from typing import Optional, Annotated, List
from pydantic import BaseModel, Field, BeforeValidator

# Converter for MongoDB ObjectId to string
PyObjectId = Annotated[str, BeforeValidator(str)]

class PropertyType(str, Enum):
    APARTMENT = "apartment"
    HOUSE = "house"
    VILLA = "villa"
    STUDIO = "studio"

class FurnishedStatus(str, Enum):
    UNFURNISHED = "unfurnished"
    SEMI_FURNISHED = "semi-furnished"
    FULLY_FURNISHED = "fully-furnished"

class PropertyStatus(str, Enum):
    ACTIVE = "active"
    RENTED = "rented"
    PAUSED = "paused"

class PropertyBase(BaseModel):
    title: str = Field(..., min_length=3, max_length=150)
    description: str = Field(..., min_length=10, max_length=2000)
    rent: float = Field(..., gt=0)
    deposit: float = Field(..., ge=0)
    address: str = Field(..., min_length=5, max_length=300)
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    country: str = Field(default="India")
    pincode: str = Field(..., min_length=6, max_length=10)
    latitude: float = Field(default=0.0)
    longitude: float = Field(default=0.0)
    images: List[str] = Field(default_factory=list)
    bedrooms: int = Field(..., ge=0)
    bathrooms: int = Field(..., ge=0)
    balcony: int = Field(default=0, ge=0)
    parking: bool = Field(default=False)
    furnished: FurnishedStatus = FurnishedStatus.UNFURNISHED
    petFriendly: bool = Field(default=False)
    availableFrom: str = Field(...) # Date string (e.g. YYYY-MM-DD)
    propertyType: PropertyType = PropertyType.APARTMENT
    amenities: List[str] = Field(default_factory=list)
    status: PropertyStatus = PropertyStatus.ACTIVE

class PropertyCreate(PropertyBase):
    pass

class PropertyUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=150)
    description: Optional[str] = Field(None, min_length=10, max_length=2000)
    rent: Optional[float] = Field(None, gt=0)
    deposit: Optional[float] = Field(None, ge=0)
    address: Optional[str] = Field(None, min_length=5, max_length=300)
    city: Optional[str] = Field(None, min_length=2, max_length=100)
    state: Optional[str] = Field(None, min_length=2, max_length=100)
    country: Optional[str] = None
    pincode: Optional[str] = Field(None, min_length=6, max_length=10)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    images: Optional[List[str]] = None
    bedrooms: Optional[int] = Field(None, ge=0)
    bathrooms: Optional[int] = Field(None, ge=0)
    balcony: Optional[int] = Field(None, ge=0)
    parking: Optional[bool] = None
    furnished: Optional[FurnishedStatus] = None
    petFriendly: Optional[bool] = None
    availableFrom: Optional[str] = None
    propertyType: Optional[PropertyType] = None
    amenities: Optional[List[str]] = None
    status: Optional[PropertyStatus] = None

class OwnerContact(BaseModel):
    name: str
    email: str
    phone: str

class PropertyResponse(BaseModel):
    id: PyObjectId = Field(validation_alias="_id")
    title: str
    description: str
    rent: float
    deposit: float
    address: str
    city: str
    state: str
    country: str
    pincode: str
    latitude: float
    longitude: float
    images: List[str]
    ownerId: PyObjectId
    owner: Optional[OwnerContact] = None
    bedrooms: int
    bathrooms: int
    balcony: int
    parking: bool
    furnished: FurnishedStatus
    petFriendly: bool
    availableFrom: str
    propertyType: PropertyType
    amenities: List[str]
    status: PropertyStatus
    views: int
    createdAt: datetime

    class Config:
        populate_by_name = True
        json_encoders = {datetime: lambda v: v.isoformat()}

class PropertyInDB(PropertyBase):
    id: PyObjectId = Field(default_factory=str, alias="_id")
    ownerId: PyObjectId
    views: int = 0
    createdAt: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
