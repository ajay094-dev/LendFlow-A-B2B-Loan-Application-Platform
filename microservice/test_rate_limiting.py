#!/usr/bin/env python3
"""
Test script for rate limiting functionality.
Run this to verify that slowapi is correctly limiting requests to 60 per minute.
"""

import requests
import time
import json

BASE_URL = "http://127.0.0.1:8000"
API_KEY = "lendapi-dev-key"

def test_rate_limiting():
    """Test rate limiting on mock credit check endpoint"""
    
    headers = {
        "X-API-Key": API_KEY,
        "Content-Type": "application/json"
    }
    
    payload = {
        "ssn": "123-45-6789",
        "dob": "1990-01-01"
    }
    
    print("Testing rate limiting (60 requests/minute)...")
    print("Making rapid requests to /run/mock-credit-check")
    print("-" * 50)
    
    success_count = 0
    rate_limited_count = 0
    
    # Make 65 requests rapidly (should hit rate limit)
    for i in range(1, 66):
        try:
            response = requests.post(
                f"{BASE_URL}/run/mock-credit-check",
                headers=headers,
                json=payload,
                timeout=5
            )
            
            if response.status_code == 200:
                success_count += 1
                print(f"Request {i}: ✅ SUCCESS (200)")
            elif response.status_code == 429:
                rate_limited_count += 1
                print(f"Request {i}: 🚫 RATE LIMITED (429)")
                print(f"   Rate limit reached after {success_count} successful requests")
                break
            else:
                print(f"Request {i}: ❌ ERROR ({response.status_code}) - {response.text}")
                
        except requests.exceptions.RequestException as e:
            print(f"Request {i}: ❌ CONNECTION ERROR - {e}")
            
        # Small delay to avoid overwhelming the server
        time.sleep(0.1)
    
    print("-" * 50)
    print(f"Results:")
    print(f"  ✅ Successful requests: {success_count}")
    print(f"  🚫 Rate limited requests: {rate_limited_count}")
    
    if rate_limited_count > 0:
        print("\n🎉 Rate limiting is working correctly!")
        print(f"   Limit triggered after {success_count} requests")
    else:
        print("\n⚠️  Rate limiting may not be working")
        print("   Expected to see 429 responses after ~60 requests")

def test_different_api_keys():
    """Test that different API keys have separate rate limits"""
    print("\n" + "="*60)
    print("Testing separate rate limits for different API keys...")
    
    # We only have one valid key, so this is just a conceptual test
    print("Note: This would require multiple valid API keys to test properly")
    print("Each API key should have its own separate 60/minute limit")

if __name__ == "__main__":
    print("🧪 Rate Limiting Test Suite")
    print("="*60)
    
    # Check if server is running
    try:
        response = requests.get(f"{BASE_URL}/ping")
        if response.status_code == 200:
            print("✅ Server is running")
        else:
            print("❌ Server responded with error")
            exit(1)
    except requests.exceptions.RequestException:
        print("❌ Cannot connect to server. Make sure it's running at http://127.0.0.1:8000")
        exit(1)
    
    test_rate_limiting()
    test_different_api_keys()
    
    print("\n✅ Testing complete!") 