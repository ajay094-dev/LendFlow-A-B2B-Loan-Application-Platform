import asyncio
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
    
    Requires API key authentication. Returns cached results when available (30-minute TTL),
    indicated by the `from_cache` and `cache_timestamp` fields in the response.
    This is a placeholder - you'll need to implement actual Equifax API integration.
    
    Mock rules (until real integration):
    - Special cases: 000-00-0000 → 400 INVALID_SSN; 999-99-9999 → 404 NOT_FOUND; suffix 99 → 503 SERVICE_UNAVAILABLE; suffix 88 → ~2.5s delay
    - Suffix mapping: 00(820 approved very_low), 01(740 approved low), 02(650 conditional medium), 03(580 declined high), 04(480 declined very_high),
      05(300 thin_file unknown), 06(610 frozen unknown), 07(700 IDV required unknown), 08(695 pending medium), 09(850 premium minimal), 77(650 conditional medium), default(720 approved low)
    Note: credit_score is int per schema; unknown cases use placeholder scores.
    """
    try:
        logger.info("Processing Equifax credit check", ssn=credit_check_request.ssn[:3]+"***")
        
        # Check Redis cache first
        redis_client = await get_redis()
        cache_key = f"equifax_check:{credit_check_request.ssn}:{credit_check_request.dob}"
        
        cached_result = await redis_client.get(cache_key)
        if cached_result:
            logger.info("Returning cached Equifax result", ssn=credit_check_request.ssn[:3]+"***")
            result_data = json.loads(cached_result)
            # Add cache info to response
            result_data["from_cache"] = True
            result_data["cache_timestamp"] = result_data.get("cache_timestamp", get_utc_timestamp())
            return EquifaxCreditCheckResponse(**result_data)
        
        # Build realistic mock behavior based on SSN
        ssn_digits = "".join(ch for ch in credit_check_request.ssn if ch.isdigit())
        ssn_suffix = ssn_digits[-2:] if len(ssn_digits) >= 2 else "00"

        # Error scenarios (raise HTTP errors - don't cache these)
        if credit_check_request.ssn == "000-00-0000":
            raise HTTPException(status_code=400, detail={"error": "Invalid SSN format", "code": "INVALID_SSN"})
        if credit_check_request.ssn == "999-99-9999":
            raise HTTPException(status_code=404, detail={"error": "Applicant not found in credit database", "code": "NOT_FOUND"})
        if ssn_suffix == "99":
            raise HTTPException(status_code=503, detail={"error": "Credit service temporarily unavailable", "code": "SERVICE_UNAVAILABLE"})

        # Delay scenario to simulate slow upstream
        if ssn_suffix == "88":
            await asyncio.sleep(2.5)
        else:
            await asyncio.sleep(0.3)

        # Success scenarios mapping (schema-compliant)
        mapping = {
            "00": {"credit_score": 820, "status": "approved", "risk_level": "very_low"},
            "01": {"credit_score": 740, "status": "approved", "risk_level": "low"},
            "02": {"credit_score": 650, "status": "conditional_approval", "risk_level": "medium"},
            "03": {"credit_score": 580, "status": "declined", "risk_level": "high"},
            "04": {"credit_score": 480, "status": "declined", "risk_level": "very_high"},
            # For cases where score might be unknown in real life, we still return a minimal valid score to satisfy schema
            "05": {"credit_score": 300, "status": "thin_file", "risk_level": "unknown"},
            "06": {"credit_score": 610, "status": "frozen", "risk_level": "unknown"},
            "07": {"credit_score": 700, "status": "identity_verification_required", "risk_level": "unknown"},
            "08": {"credit_score": 695, "status": "pending_review", "risk_level": "medium"},
            "09": {"credit_score": 850, "status": "premium_approved", "risk_level": "minimal"},
            "77": {"credit_score": 650, "status": "conditional_approval", "risk_level": "medium"},
        }

        base = mapping.get(ssn_suffix, {"credit_score": 720, "status": "approved", "risk_level": "low"})
        mock_equifax_response = {
            "credit_score": base["credit_score"],
            "status": base["status"],
            "risk_level": base["risk_level"],
            "request_id": f"EFX-2024-{ssn_suffix}",
            "provider": "equifax",
            "from_cache": False,
            "cache_timestamp": get_utc_timestamp()
        }
        
        # Cache the successful result for 30 minutes (shorter than mock endpoint)
        await redis_client.setex(cache_key, 1800, json.dumps(mock_equifax_response))
        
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
        
        logger.info("Equifax credit check completed", 
                   request_id=mock_equifax_response["request_id"],
                   credit_score=mock_equifax_response["credit_score"],
                   api_key_prefix=api_key[:8]+"***")
        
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