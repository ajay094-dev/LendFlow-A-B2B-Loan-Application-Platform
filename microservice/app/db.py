from motor.motor_asyncio import AsyncIOMotorClient
from app.config import MONGO_URL, LENDAPI_DB, REDIS_URL
import redis.asyncio as redis

# Create async MongoDB client
client = AsyncIOMotorClient(MONGO_URL)
db = client[LENDAPI_DB]

# Redis client for caching
redis_client = redis.from_url(REDIS_URL, decode_responses=True)

# Return the async database instance
async def get_db():
    return db

# Return the Redis client
async def get_redis():
    return redis_client