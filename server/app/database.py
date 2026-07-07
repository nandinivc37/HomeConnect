import logging
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

logger = logging.getLogger("homeconnect.database")

class Database:
    client: AsyncIOMotorClient = None
    db = None

db_instance = Database()

async def connect_to_mongo():
    logger.info("Connecting to MongoDB...")
    try:
        db_instance.client = AsyncIOMotorClient(settings.MONGODB_URI)
        # Parse database name from connection string or default
        db_name = settings.MONGODB_URI.split("/")[-1].split("?")[0]
        if not db_name:
            db_name = "homeconnect"
        db_instance.db = db_instance.client[db_name]
        
        # Simple ping to test connectivity
        await db_instance.client.admin.command('ping')
        logger.info(f"Successfully connected to MongoDB database: {db_name}")
        
        # Setup/Create Indexes
        users_col = db_instance.db["users"]
        properties_col = db_instance.db["properties"]
        favorites_col = db_instance.db["favorites"]
        contacts_col = db_instance.db["contacts"]
        
        await users_col.create_index("email", unique=True)
        await properties_col.create_index("city")
        await properties_col.create_index("status")
        await properties_col.create_index("ownerId")
        await favorites_col.create_index([("userId", 1), ("propertyId", 1)], unique=True)
        await contacts_col.create_index("propertyId")
        await contacts_col.create_index("senderId")
        await contacts_col.create_index("receiverId")
        logger.info("Successfully initialized MongoDB indexes.")
        
    except Exception as e:
        logger.error(f"Failed to connect to MongoDB: {e}")
        raise e

async def close_mongo_connection():
    logger.info("Closing MongoDB connection...")
    if db_instance.client is not None:
        db_instance.client.close()
        logger.info("MongoDB connection closed.")

def get_database():
    if db_instance.db is None:
        raise RuntimeError("Database not initialized. Call connect_to_mongo first.")
    return db_instance.db

def get_collection(collection_name: str):
    db = get_database()
    return db[collection_name]
