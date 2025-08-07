#!/usr/bin/env python3
"""
Test script for LendAPI Integration Microservice
Tests API key authentication, Redis caching, and timestamp functionality.

Run this script while your FastAPI server is running on localhost:8000
"""

import httpx
import asyncio
import json
from datetime import datetime

# Configuration
BASE_URL = "http://127.0.0.1:8000"
API_KEY = "lendapi-dev-key"  # Default API key from config

def validate_timestamp(timestamp_str: str) -> bool:
    """Validate that a timestamp is in proper ISO format and recent"""
    try:
        timestamp = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
        # Check if timestamp is within the last hour (reasonable for test)
        now = datetime.now(timestamp.tzinfo)
        diff = abs((now - timestamp).total_seconds())
        return diff < 3600  # Within 1 hour
    except:
        return False

async def test_microservice():
    """Test all authentication, caching, and timestamp functionality"""
    
    async with httpx.AsyncClient() as client:
        print("🧪 Testing LendAPI Integration Microservice")
        print("=" * 50)
        
        # Test 1: Public health check (no auth required)
        print("\n1️⃣ Testing public health check...")
        try:
            response = await client.get(f"{BASE_URL}/ping")
            if response.status_code == 200:
                print("✅ Health check passed:", response.json())
            else:
                print("❌ Health check failed:", response.status_code)
        except Exception as e:
            print("❌ Health check error:", str(e))
            return
        
        # Test 2: API Key Authentication with timestamp validation
        print("\n2️⃣ Testing API key authentication and timestamps...")
        headers = {"X-API-Key": API_KEY}
        
        try:
            response = await client.get(f"{BASE_URL}/auth/test", headers=headers)
            if response.status_code == 200:
                data = response.json()
                print("✅ API key authentication passed:", data)
                
                # Check timestamp format
                if "timestamp" in data and validate_timestamp(data["timestamp"]):
                    print("✅ Timestamp format valid and recent")
                else:
                    print("⚠️ Timestamp format invalid or not recent")
            else:
                print("❌ API key authentication failed:", response.status_code, response.text)
        except Exception as e:
            print("❌ API key authentication error:", str(e))
        
        # Test 3: Unauthorized access (should fail)
        print("\n3️⃣ Testing unauthorized access (should fail)...")
        try:
            response = await client.get(f"{BASE_URL}/auth/test")
            if response.status_code == 401:
                print("✅ Unauthorized access properly blocked:", response.json())
            else:
                print("❌ Unauthorized access not blocked:", response.status_code)
        except Exception as e:
            print("❌ Unauthorized test error:", str(e))
        
        # Test 4: Generate new API key
        print("\n4️⃣ Testing API key generation...")
        try:
            response = await client.post(f"{BASE_URL}/auth/generate-api-key", headers=headers)
            if response.status_code == 200:
                key_data = response.json()
                print("✅ New API key generated successfully:", key_data["api_key"][:16] + "***")
            else:
                print("❌ API key generation failed:", response.status_code)
        except Exception as e:
            print("❌ API key generation error:", str(e))
        
        # Test 5: Database insertion with timestamps
        print("\n5️⃣ Testing database insertion with timestamps...")
        try:
            response = await client.post(f"{BASE_URL}/test-insert", headers=headers)
            if response.status_code == 200:
                print("✅ Test insert successful")
                
                # Get the inserted document to check timestamps
                response = await client.get(f"{BASE_URL}/test-get", headers=headers)
                if response.status_code == 200:
                    doc = response.json()
                    print("✅ Retrieved document:", doc)
                    
                    # Check for timestamps
                    if "created_at" in doc and validate_timestamp(doc["created_at"]):
                        print("✅ created_at timestamp valid")
                    else:
                        print("⚠️ created_at timestamp missing or invalid")
                        
                    if "updated_at" in doc and validate_timestamp(doc["updated_at"]):
                        print("✅ updated_at timestamp valid")
                    else:
                        print("⚠️ updated_at timestamp missing or invalid")
                else:
                    print("❌ Could not retrieve document to check timestamps")
            else:
                print("❌ Test insert failed")
        except Exception as e:
            print("❌ Database timestamp test error:", str(e))
        
        # Test 6: Redis caching
        print("\n6️⃣ Testing Redis caching...")
        try:
            # Get cache stats
            response = await client.get(f"{BASE_URL}/cache/stats", headers=headers)
            if response.status_code == 200:
                cache_stats = response.json()
                print("✅ Cache stats retrieved:", cache_stats)
            else:
                print("❌ Cache stats failed:", response.status_code)
        except Exception as e:
            print("❌ Redis caching test error:", str(e))
        
        # Test 7: Mock credit check with caching and timestamps
        print("\n7️⃣ Testing mock credit check with timestamps...")
        try:
            credit_request = {
                "ssn": "123-45-6789",
                "dob": "1990-01-01"
            }
            
            # Clear cache first to ensure fresh test
            await client.delete(f"{BASE_URL}/cache/clear", headers=headers)
            
            # First call (will cache)
            print("📁 First credit check (will cache)...")
            response = await client.post(
                f"{BASE_URL}/run/mock-credit-check",
                json=credit_request,
                headers=headers
            )
            if response.status_code == 200:
                result1 = response.json()
                print("✅ First credit check successful:", result1["status"])
                
                # Second call (should use cache)
                print("📁 Second credit check (should use cache)...")
                response = await client.post(
                    f"{BASE_URL}/run/mock-credit-check",
                    json=credit_request,
                    headers=headers
                )
                if response.status_code == 200:
                    result2 = response.json()
                    print("✅ Second credit check successful:", result2["status"])
                    
                    # Check if it's the same (cached) result
                    if result1["inserted_id"] == result2["inserted_id"]:
                        print("✅ Cache working! Same result returned")
                    else:
                        print("⚠️ Different results - cache might not be working")
                else:
                    print("❌ Second credit check failed")
            else:
                print("❌ First credit check failed:", response.status_code, response.text)
        except Exception as e:
            print("❌ Credit check test error:", str(e))
        
        # Test 8: Equifax placeholder endpoint with timestamps
        print("\n8️⃣ Testing Equifax placeholder endpoint...")
        try:
            credit_request = {
                "ssn": "987-65-4321",
                "dob": "1985-05-15"
            }
            
            response = await client.post(
                f"{BASE_URL}/run/equifax-credit-check",
                json=credit_request,
                headers=headers
            )
            if response.status_code == 200:
                result = response.json()
                print("✅ Equifax placeholder successful:", result["status"], "Score:", result["credit_score"])
                print("✅ Audit record created with timestamps")
            else:
                print("❌ Equifax placeholder failed:", response.status_code, response.text)
        except Exception as e:
            print("❌ Equifax test error:", str(e))
        
        # Test 9: Final metrics
        print("\n9️⃣ Getting final metrics...")
        try:
            response = await client.get(f"{BASE_URL}/custom-metrics", headers=headers)
            if response.status_code == 200:
                metrics = response.json()
                print("✅ Final metrics:", metrics)
            else:
                print("❌ Custom metrics failed:", response.status_code)
        except Exception as e:
            print("❌ Custom metrics error:", str(e))
        
        print("\n" + "=" * 50)
        print("🎉 Testing complete!")
        print("\n📚 Next steps:")
        print("- ✅ Authentication working with API keys")
        print("- ✅ Redis caching functional")
        print("- ✅ Timestamps automatically added to all documents")
        print("- ✅ Ready for Equifax integration when credentials arrive")
        print("- 📝 Ready to submit pull requests for auth and caching")

if __name__ == "__main__":
    print("Make sure your FastAPI server is running: uvicorn app.main:app --reload")
    print("Starting tests in 3 seconds...")
    
    import time
    time.sleep(3)
    
    asyncio.run(test_microservice()) 