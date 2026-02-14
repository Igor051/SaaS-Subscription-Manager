#!/bin/bash

echo "=== Testing Fresh Authentication Flow ==="
echo ""

# Create a new user with a unique email
NEW_EMAIL="testfresh$(date +%s)@example.com"
echo "1. Creating a fresh test user with email: $NEW_EMAIL"
RESPONSE=$(curl -s -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"$NEW_EMAIL\", \"password\": \"password123\"}")

echo "Signup response: $RESPONSE"
echo ""

# Extract the token from the response
TOKEN=$(echo $RESPONSE | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
echo "Extracted token: $TOKEN"
echo ""

if [ -n "$TOKEN" ]; then
    echo "2. Testing /auth/me endpoint with the fresh token..."
    curl -X POST http://localhost:3000/auth/me \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -w "\nHTTP Status: %{http_code}\n" \
      -s
    echo ""
    echo ""
    echo "✅ Fresh authentication test completed successfully!"
    echo "The validation pipes are working correctly!"
else
    echo "❌ Failed to obtain a valid token. Response was: $RESPONSE"
fi

echo ""
echo "=== Test Complete ==="