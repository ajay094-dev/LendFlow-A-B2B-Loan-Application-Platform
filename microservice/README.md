# LendAPI Integration Microservice

A high-performance, asynchronous microservice built with FastAPI for integrating with third-party data providers in LendAPI's financial onboarding platform.

## 🎯 Project Overview

This microservice aims to be **2-5x faster** than legacy Django integrations by leveraging:
- **Async-first architecture** for better concurrency
- **Redis caching** to reduce external API calls
- **Structured logging** and **Prometheus metrics**
- **Type safety** with Pydantic models


## 🏗️ Architecture

**Tech Stack:** FastAPI, Motor (async MongoDB), Redis, Pydantic, Structlog, Prometheus

```
Client Apps ──▶ FastAPI Service ──▶ Third-party APIs
                      │
                      ▼
               MongoDB + Redis
              (Audit)   (Cache)
```

## 🚀 Quick Start

### Prerequisites
- Python 3.9+, MongoDB, Redis

### Installation
```bash
# Setup environment
python3 -m venv venv
source venv/bin/activate
pip install -r app/requirements.txt

# Configure .env file
MONGO_URL=mongodb://localhost:27017
LENDAPI_DB=lendapi_dev
REDIS_URL=redis://localhost:6379
API_KEY_SECRET=your-secret-api-key

# Start services and run
uvicorn app.main:app --reload
```

### Verify Installation
- **API Docs:** http://127.0.0.1:8000/docs
- **Health Check:** http://127.0.0.1:8000/ping
- **Metrics:** http://127.0.0.1:8000/metrics

## 📚 API Endpoints

### Health Check
```http
GET /ping
```
Returns service health and database connectivity status.

### Mock Credit Check
```http
POST /run/mock-credit-check
Content-Type: application/json

{
  "ssn": "123-45-6789",
  "dob": "1990-01-01"
}
```

### Equifax Credit Check (Placeholder)
```http
POST /run/equifax-credit-check
```
Production-ready endpoint for Equifax integration (currently returns mock data).

## ⚡ Performance Features

- **Async operations** with Motor and pooled HTTP connections
- **Redis caching** for credit checks (1hr TTL) and queries (5min TTL)
- **Structured logging** with correlation IDs
- **Prometheus metrics** for monitoring
- **API key authentication** for secure access
- **Rate limiting** of 60 requests/minute per API key for credit check endpoints

## 🔒 Rate Limiting

The service implements rate limiting to prevent overload and manage batch processing:

- **Limit:** 60 requests per minute per API key
- **Protected endpoints:** `/run/mock-credit-check`, `/run/equifax-credit-check`
- **Storage:** Redis-backed for reliable async operation
- **Response:** 429 Too Many Requests when limit exceeded

## 🧪 Testing

Run tests with:
```bash
python test_auth_and_redis.py
```

## 📝 Development Status

- ✅ Core FastAPI structure
- ✅ MongoDB integration with Motor
- ✅ Redis caching layer
- ✅ API key authentication
- ✅ Health checks and metrics
- ✅ Mock credit check endpoint
- ✅ Rate limiting implementation
- 🚧 Equifax integration (pending API access)
- 🚧 Additional third-party integrations

## 🔧 Configuration

The service uses environment variables for configuration. Key settings:
- Database connections (MongoDB, Redis)
- API authentication secrets
- Cache TTL settings
- Logging levels

## 📊 Monitoring

The service includes comprehensive monitoring:
- Health checks with dependency verification
- Custom application metrics
- Prometheus integration
- Structured JSON logging
- Request/response correlation tracking

---

**Next Steps:** Equifax API integration, performance benchmarking, additional third-party providers.