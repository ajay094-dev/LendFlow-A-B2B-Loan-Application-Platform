from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
import structlog
import httpx
import json
from typing import Dict, Any
from prometheus_fastapi_instrumentator import Instrumentator
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from starlette.requests import Request

from app.schemas import CreditCheckRequest, MockCreditCheckResponse, HealthCheckResponse, EquifaxCreditCheckResponse
from app.db import get_db, get_redis
from app.auth import verify_api_key, generate_api_key
from app.utils import prepare_document_for_insert, get_utc_timestamp
from app.config import REDIS_URL

# Rate Limiting: 60 requests/minute per API key using slowapi with Redis backend
# Protected endpoints: /run/mock-credit-check, /run/equifax-credit-check

# Configure structured logging
structlog.configure(
    processors=[
        structlog.stdlib.filter_by_level,
        structlog.stdlib.add_logger_name,
        structlog.stdlib.add_log_level,
        structlog.stdlib.PositionalArgumentsFormatter(),
        structlog.processors.JSONRenderer()
    ],
    context_class=dict,
    logger_factory=structlog.stdlib.LoggerFactory(),
    cache_logger_on_first_use=True,
)

logger = structlog.get_logger()

# Function to get API key for rate limiting
def get_api_key_for_rate_limit(request: Request) -> str:
    """Get API key from request header for rate limiting"""
    api_key = request.headers.get("X-API-Key")
    return api_key if api_key else get_remote_address(request)

# Rate limiting configuration
limiter = Limiter(key_func=get_api_key_for_rate_limit, storage_uri=REDIS_URL)

# Create a FastAPI application instance with metadata
app = FastAPI(
    title="LendAPI Integration Microservice",
    description="High-performance async microservice for third-party financial API integrations. Features include API key authentication, Redis caching, rate limiting (60 requests/minute per API key), and comprehensive monitoring.",
    version="1.0.0"
)

# Add rate limiting state and exception handler
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add Prometheus metrics
instrumentator = Instrumentator()
instrumentator.instrument(app).expose(app, dependencies=[Depends(verify_api_key)])

# Async HTTP client for external API calls
http_client = httpx.AsyncClient(
    timeout=httpx.Timeout(30.0),
    limits=httpx.Limits(max_keepalive_connections=100, max_connections=100)
)

@app.on_event("startup")
async def startup_event():
    logger.info("FastAPI microservice starting up")

@app.on_event("shutdown")
async def shutdown_event():
    await http_client.aclose()
    logger.info("FastAPI microservice shutting down")

# Public health check route (no authentication required)
@app.get("/ping", response_model=HealthCheckResponse)
async def ping():
    """
    Health check endpoint with database connectivity verification.
    Public endpoint - no authentication required.
    """
    try:
        db = await get_db()
        redis_client = await get_redis()
        
        # Test database connectivity
        await db.command("ping")
        
        # Test Redis connectivity
        await redis_client.ping()
        
        return {"message": "pong", "status": "healthy", "database": "connected"}
    except Exception as e:
        logger.error("Health check failed", error=str(e))
        raise HTTPException(status_code=503, detail="Service unavailable")

# Authentication testing endpoints
@app.post("/auth/generate-api-key")
async def generate_new_api_key(api_key: str = Depends(verify_api_key)):
    """
    Generate a new API key.
    Requires existing API key authentication.
    """
    new_key = generate_api_key()
    logger.info("New API key generated")
    return {"api_key": new_key, "note": "Add this to VALID_API_KEYS environment variable"}

@app.get("/auth/test")
async def test_auth(api_key: str = Depends(verify_api_key)):
    """
    Test authentication endpoint.
    Requires API key authentication.
    """
    return {
        "message": "Authentication successful", 
        "api_key_prefix": api_key[:8] + "***",
        "timestamp": get_utc_timestamp()
    }

# Test routes (require authentication)
@app.post("/test-insert")
async def insert_test(api_key: str = Depends(verify_api_key)):
    """
    Async test endpoint for database insertion.
    Requires API key authentication.
    """
    try:
        db = await get_db()
        doc = {
            "message": "Hello from FastAPI", 
            "authenticated_by": api_key[:8] + "***"
        }
        # Add timestamps using utility function
        doc = prepare_document_for_insert(doc)
        
        result = await db.test.insert_one(doc)
        #logger.info("Test document inserted", doc_id=str(result.inserted_id))
        return {"inserted_id": str(result.inserted_id)}
    except Exception as e:
        logger.error("Test insert failed", error=str(e))
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/test-get")
async def get_latest_doc(api_key: str = Depends(verify_api_key)):
    """
    Async test endpoint with Redis caching for improved performance.
    Requires API key authentication.
    """
    try:
        redis_client = await get_redis()
        
        # Try to get from cache first
        cached_doc = await redis_client.get("latest_test_doc")
        if cached_doc:
            logger.info("Returning cached test document")
            return json.loads(cached_doc)
        
        # If not in cache, get from database
        db = await get_db()
        doc = await db.test.find_one(sort=[("_id", -1)])
        
        if doc:
            doc["_id"] = str(doc["_id"])
            # Cache for 5 minutes
            await redis_client.setex("latest_test_doc", 300, json.dumps(doc))
            # logger.info("Test document retrieved and cached", doc_id=doc["_id"])
            return doc
        else:
            return {"message": "No documents found"}
            
    except Exception as e:
        logger.error("Test get failed", error=str(e))
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# Redis cache management endpoints
@app.get("/cache/stats")
async def get_cache_stats(api_key: str = Depends(verify_api_key)):
    """
    Get Redis cache statistics.
    Requires API key authentication.
    """
    try:
        redis_client = await get_redis()
        info = await redis_client.info()
        
        stats = {
            "redis_version": info.get("redis_version"),
            "used_memory": info.get("used_memory_human"),
            "connected_clients": info.get("connected_clients"),
            "total_commands_processed": info.get("total_commands_processed"),
            "keyspace_hits": info.get("keyspace_hits", 0),
            "keyspace_misses": info.get("keyspace_misses", 0)
        }
        
        # Calculate hit ratio
        hits = stats["keyspace_hits"]
        misses = stats["keyspace_misses"]
        total = hits + misses
        hit_ratio = (hits / total * 100) if total > 0 else 0
        stats["hit_ratio_percent"] = round(hit_ratio, 2)
        
        return {"cache_stats": stats}
        
    except Exception as e:
        logger.error("Cache stats failed", error=str(e))
        raise HTTPException(status_code=500, detail=f"Cache error: {str(e)}")

@app.delete("/cache/clear")
async def clear_cache(api_key: str = Depends(verify_api_key)):
    """
    Clear all cached data.
    Requires API key authentication.
    """
    try:
        redis_client = await get_redis()
        await redis_client.flushdb()
        logger.info("Cache cleared successfully")
        return {"message": "Cache cleared successfully"}
        
    except Exception as e:
        logger.error("Cache clear failed", error=str(e))
        raise HTTPException(status_code=500, detail=f"Cache error: {str(e)}")

# Enhanced mock credit check with authentication and caching
@app.post("/run/mock-credit-check", response_model=MockCreditCheckResponse)
@limiter.limit("60/minute")
async def mock_credit_check(request: Request, credit_check_request: CreditCheckRequest, api_key: str = Depends(verify_api_key)):
    """
    Enhanced mock credit check with caching and async database operations.
    
    **Rate Limited:** 60 requests per minute per API key
    
    Requires API key authentication. Returns cached results when available.
    """
    try:
        redis_client = await get_redis()
        
        # Create cache key based on SSN and DOB
        cache_key = f"credit_check:{credit_check_request.ssn}:{credit_check_request.dob}"
        
        # Check cache first
        cached_result = await redis_client.get(cache_key)
        if cached_result:
            logger.info("Returning cached credit check result", ssn=credit_check_request.ssn[:3]+"***")
            result_data = json.loads(cached_result)
            # Add cache info to response
            result_data["from_cache"] = True
            result_data["cache_timestamp"] = result_data.get("cache_timestamp", get_utc_timestamp())
            return MockCreditCheckResponse(**result_data)
        
        # If not cached, process and store
        db = await get_db()
        
        # Prepare document with authentication info and timestamps
        request_data = credit_check_request.dict()
        request_data["authenticated_by"] = api_key[:8] + "***"
        request_data = prepare_document_for_insert(request_data)
        
        result = await db.mock.insert_one(request_data)
        
        response_data = {
            "status": "stored",
            "inserted_id": str(result.inserted_id),
            "data": credit_check_request.dict(),
            "from_cache": False,
            "cache_timestamp": get_utc_timestamp()
        }
        
        # Cache the result for 1 hour (include cache_timestamp)
        await redis_client.setex(cache_key, 3600, json.dumps(response_data))
        
        # logger.info("Credit check processed and cached", 
        #            doc_id=str(result.inserted_id), 
        #            ssn=credit_check_request.ssn[:3]+"***",
        #            api_key_prefix=api_key[:8]+"***")
        
        return MockCreditCheckResponse(**response_data)
        
    except Exception as e:
        logger.error("Mock credit check failed", error=str(e), ssn=credit_check_request.ssn[:3]+"***")
        raise HTTPException(status_code=500, detail=f"Processing error: {str(e)}")

# Equifax integration endpoint (placeholder - requires authentication)
@app.post("/run/equifax-credit-check", response_model=EquifaxCreditCheckResponse)
@limiter.limit("60/minute")
async def equifax_credit_check(request: Request, credit_check_request: CreditCheckRequest, api_key: str = Depends(verify_api_key)):
    """
    Equifax credit check integration with async HTTP calls and error handling.
    
    **Rate Limited:** 60 requests per minute per API key
    
    Requires API key authentication. This is a placeholder - you'll need to implement actual Equifax API integration.
    """
    try:
        logger.info("Processing Equifax credit check", ssn=credit_check_request.ssn[:3]+"***")
        
        # TODO: Implement actual Equifax API call
        # Example structure for when you integrate:
        # async with http_client as client:
        #     response = await client.post(
        #         "https://api.equifax.com/v1/credit-check",
        #         json=credit_check_request.dict(),
        #         headers={"Authorization": "Bearer YOUR_TOKEN"}
        #     )
        #     equifax_data = response.json()
        
        # Mock response for now
        mock_equifax_response = {
            "credit_score": 750,
            "status": "approved",
            "risk_level": "low",
            "request_id": "EFX-2024-001",
            "provider": "equifax"
        }
        
        # Store in database for audit trail with proper timestamps
        db = await get_db()
        audit_record = {
            "request": credit_check_request.dict(),
            "response": mock_equifax_response,
            "provider": "equifax",
            "authenticated_by": api_key[:8] + "***"
        }
        audit_record = prepare_document_for_insert(audit_record)
        
        await db.equifax_audit.insert_one(audit_record)
        
        # logger.info("Equifax credit check completed", 
        #            request_id=mock_equifax_response["request_id"],
        #            credit_score=mock_equifax_response["credit_score"],
        #            api_key_prefix=api_key[:8]+"***")
        
        return EquifaxCreditCheckResponse(**mock_equifax_response)
        
    except Exception as e:
        logger.error("Equifax credit check failed", error=str(e), ssn=credit_check_request.ssn[:3]+"***")
        raise HTTPException(status_code=500, detail=f"Equifax integration error: {str(e)}")

# Performance monitoring endpoint (requires authentication)
@app.get("/custom-metrics", include_in_schema=False)
async def get_custom_metrics(api_key: str = Depends(verify_api_key)):
    """
    Custom metrics endpoint for monitoring performance.
    Requires API key authentication.
    """
    try:
        db = await get_db()
        redis_client = await get_redis()
        
        # Get some basic stats
        mock_count = await db.mock.count_documents({})
        equifax_count = await db.equifax_audit.count_documents({})
        
        # Get Redis stats
        info = await redis_client.info()
        
        metrics = {
            "total_mock_checks": mock_count,
            "total_equifax_checks": equifax_count,
            "service_status": "healthy",
            "cache_status": "connected",
            "cache_hit_ratio": info.get("keyspace_hits", 0) / max(info.get("keyspace_hits", 0) + info.get("keyspace_misses", 0), 1) * 100
        }
        
        return metrics
        
    except Exception as e:
        logger.error("Metrics collection failed", error=str(e))
        return {"error": "Metrics unavailable", "status": "degraded"}