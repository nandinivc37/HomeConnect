from datetime import datetime
from typing import Optional, Annotated
from pydantic import BaseModel, Field, BeforeValidator
from app.models.property import PropertyResponse

PyObjectId = Annotated[str, BeforeValidator(str)]

class FavoriteBase(BaseModel):
    propertyId: PyObjectId

class FavoriteInDB(FavoriteBase):
    id: PyObjectId = Field(default_factory=str, alias="_id")
    userId: PyObjectId
    createdAt: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True

class FavoriteResponse(BaseModel):
    id: PyObjectId = Field(validation_alias="_id")
    propertyId: PyObjectId
    userId: PyObjectId
    createdAt: datetime
    propertyDetails: Optional[PropertyResponse] = None

    class Config:
        populate_by_name = True
        json_encoders = {datetime: lambda v: v.isoformat()}
