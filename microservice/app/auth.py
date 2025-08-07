from fastapi import HTTPException, Depends, status
from fastapi.security import APIKeyHeader
from typing import Optional
import secrets
import structlog

from app.config import API_KEY_SECRET, VALID_API_KEYS

logger = structlog.get_logger()

# API Key security scheme
api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)

class AuthError(HTTPException):
    """Custom authentication error"""
    def __init__(self, detail: str):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            headers={"WWW-Authenticate": "API-Key"}
        )

def verify_api_key(api_key: Optional[str] = Depends(api_key_header)) -> str:
    """
    Verify API key authentication.
    Use this as a dependency in FastAPI routes that require authentication.
    """
    if not api_key:
        logger.warning("API key authentication failed: No API key provided")
        raise AuthError("API key required")
    
    if api_key not in VALID_API_KEYS:
        logger.warning("API key authentication failed: Invalid API key", api_key_prefix=api_key[:8]+"***")
        raise AuthError("Invalid API key")
    
    logger.info("API key authentication successful", api_key_prefix=api_key[:8]+"***")
    return api_key

def generate_api_key() -> str:
    """
    Generate a secure API key.
    Useful for creating new API keys for clients.
    """
    api_key = f"lendapi-{secrets.token_urlsafe(32)}"
    logger.info("New API key generated", api_key_prefix=api_key[:16]+"***")
    return api_key 