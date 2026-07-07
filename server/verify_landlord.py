import asyncio
import sys
from bson import ObjectId
from app.config import settings
from app.database import connect_to_mongo, get_collection, close_mongo_connection

async def verify_user(email: str):
    await connect_to_mongo()
    users_collection = get_collection("users")
    properties_collection = get_collection("properties")
    
    # Find landlord
    user = await users_collection.find_one({"email": email})
    if not user:
        print(f"Error: No user found with email '{email}'")
        await close_mongo_connection()
        return
        
    if user.get("role") != "landlord":
        print(f"Error: User with email '{email}' is registered as a '{user.get('role')}', not a landlord.")
        await close_mongo_connection()
        return

    # Update verification status
    await users_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {"isVerified": True}}
    )
    print(f"✓ Landlord '{user.get('name')}' ({email}) is now verified!")

    # Automatically activate all paused listings owned by this landlord
    result = await properties_collection.update_many(
        {"ownerId": user["_id"], "status": "paused"},
        {"$set": {"status": "active"}}
    )
    if result.modified_count > 0:
        print(f"✓ Activated {result.modified_count} paused listing(s) owned by this landlord.")
        
    await close_mongo_connection()

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python verify_landlord.py <landlord_email>")
        sys.exit(1)
        
    email_to_verify = sys.argv[1]
    asyncio.run(verify_user(email_to_verify))
