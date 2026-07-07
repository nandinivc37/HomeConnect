from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    MONGODB_URI: str = "mongodb://localhost:27017/homeconnect"
    JWT_SECRET: str = "supersecretjwtkeyforhomeconnectappdevelopment2026!"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    
    # Cloudinary configuration
    CLOUDINARY_CLOUD_NAME: str = "dummy_cloud_name"
    CLOUDINARY_API_KEY: str = "dummy_api_key"
    CLOUDINARY_API_SECRET: str = "dummy_api_secret"
    
    # SMTP settings
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: Optional[int] = 587
    SMTP_USER: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    SMTP_FROM_EMAIL: str = "no-reply@homeconnect.com"
    SMTP_FROM_NAME: str = "HomeConnect"
    
    DEVELOPMENT_MODE: bool = True
    
    model_config = SettingsConfigDict(
        env_file=".env", 
        env_file_encoding="utf-8", 
        extra="ignore"
    )

settings = Settings()
