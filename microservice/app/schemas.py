from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, Any
from datetime import datetime

class CreditCheckRequest(BaseModel):
    ssn: str = Field(..., example="123-45-6789", description="Social Security Number")
    dob: str = Field(..., example="1990-01-01", description="Date of Birth in YYYY-MM-DD format")
    
    @validator('ssn')
    def validate_ssn(cls, v):
        # Basic SSN format validation
        if len(v.replace('-', '')) != 9:
            raise ValueError('SSN must be 9 digits')
        return v
    
    @validator('dob')
    def validate_dob(cls, v):
        # Basic date format validation
        try:
            datetime.strptime(v, '%Y-%m-%d')
        except ValueError:
            raise ValueError('Date must be in YYYY-MM-DD format')
        return v

class MockCreditCheckResponse(BaseModel):
    status: str
    inserted_id: str
    data: Dict[str, Any]
    from_cache: bool = Field(..., description="Whether result was served from cache")
    cache_timestamp: str = Field(..., description="Timestamp when result was cached")

class EquifaxCreditCheckResponse(BaseModel):
    credit_score: int = Field(..., ge=300, le=850, description="Credit score between 300-850")
    status: str = Field(..., description="Approval status")
    risk_level: str = Field(..., description="Risk assessment level")
    request_id: str = Field(..., description="Unique request identifier")
    provider: str = Field(default="equifax", description="Data provider name")

class HealthCheckResponse(BaseModel):
    message: str
    status: Optional[str] = None
    database: Optional[str] = None

class MetricsResponse(BaseModel):
    total_mock_checks: int
    total_equifax_checks: int
    service_status: str
    cache_status: str