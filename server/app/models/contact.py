from datetime import datetime
from typing import Optional, Annotated, Dict, Any
from pydantic import BaseModel, Field, BeforeValidator

PyObjectId = Annotated[str, BeforeValidator(str)]

class ContactRequestCreate(BaseModel):
    propertyId: PyObjectId
    message: str = Field(..., min_length=5, max_length=1000)

class ContactRequestInDB(BaseModel):
    id: PyObjectId = Field(default_factory=str, alias="_id")
    tenantId: PyObjectId
    landlordId: PyObjectId
    propertyId: PyObjectId
    message: str
    createdAt: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True

class TenantContactInfo(BaseModel):
    id: PyObjectId = Field(validation_alias="_id")
    name: str
    email: str
    phone: Optional[str] = None
    profileImage: Optional[str] = ""

    class Config:
        populate_by_name = True

class PropertyContactInfo(BaseModel):
    id: PyObjectId = Field(validation_alias="_id")
    title: str
    city: str

    class Config:
        populate_by_name = True

class ContactRequestResponse(BaseModel):
    id: PyObjectId = Field(validation_alias="_id")
    tenantId: PyObjectId
    landlordId: PyObjectId
    propertyId: PyObjectId
    message: str
    createdAt: datetime
    tenantDetails: Optional[TenantContactInfo] = None
    propertyDetails: Optional[PropertyContactInfo] = None

    class Config:
        populate_by_name = True
        json_encoders = {datetime: lambda v: v.isoformat()}
