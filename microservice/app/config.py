import os
from dotenv import load_dotenv

load_dotenv()  # this loads variables from a .env file

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
LENDAPI_DB = os.getenv("LENDAPI_DB", "lendapi_dev")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")

# Authentication settings
API_KEY_SECRET = os.getenv("API_KEY_SECRET", "your-secret-api-key-change-in-production")
VALID_API_KEYS = os.getenv("VALID_API_KEYS", "lendapi-dev-key,lendapi-prod-key").split(",")