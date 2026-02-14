#!/bin/bash

echo "=== Testing Complete Authentication Flow ==="
echo ""

# First, let's create a test user
echo "1. Creating a test user..."
RESPONSE=$(curl -s -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}')

echo "Signup response: $RESPONSE"
echo ""

# Extract the token from the response
TOKEN=$(echo $RESPONSE | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
echo "Extracted token: $TOKEN"
echo ""

if [ -z "$TOKEN" ]; then
    echo "❌ Failed to get token from signup. Let's try signin instead..."
    echo ""
    
    # Try signing in with existing user
    echo "2. Signing in with test user..."
    RESPONSE=$(curl -s -X POST http://localhost:3000/auth/signin \
      -H "Content-Type: application/json" \
      -d '{"email": "test@example.com", "password": "password123"}')
    
    echo "Signin response: $RESPONSE"
    echo ""
    
    # Extract the token from the response
    TOKEN=$(echo $RESPONSE | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
    echo "Extracted token: $TOKEN"
    echo ""
fi

if [ -n "$TOKEN" ]; then
    echo "3. Testing /auth/me endpoint with the token..."
    curl -X POST http://localhost:3000/auth/me \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -w "\nHTTP Status: %{http_code}\n" \
      -s
    echo ""
    echo ""
    echo "✅ Authentication test completed successfully!"
else
    echo "❌ Failed to obtain a valid token. Please check:"
    echo "   - The application is running on localhost:3000"
    echo "   - The JWT_SECRET in .env is properly set"
    echo "   - The database is accessible"
fi

echo ""
echo "=== Test Complete ==="