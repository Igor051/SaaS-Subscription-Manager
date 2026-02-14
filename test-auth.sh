#!/bin/bash

echo "Testing Authentication System"
echo "=============================="

# Start the application in the background
echo "Starting application..."
npm run start:dev &
APP_PID=$!

# Wait for the application to start
sleep 5

echo ""
echo "1. Testing User Registration (should succeed)"
echo "---------------------------------------------"
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

echo ""
echo ""
echo "2. Testing User Login (should succeed)"
echo "--------------------------------------"
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}')

echo $LOGIN_RESPONSE

# Extract the access token from the response
ACCESS_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)

echo ""
echo ""
echo "3. Testing Protected Route with Valid Token (should succeed)"
echo "-----------------------------------------------------------"
if [ ! -z "$ACCESS_TOKEN" ]; then
  curl -X POST http://localhost:3000/auth/me \
    -H "Authorization: Bearer $ACCESS_TOKEN" \
    -H "Content-Type: application/json"
else
  echo "No access token received, cannot test protected route"
fi

echo ""
echo ""
echo "4. Testing Protected Route without Token (should fail)"
echo "-----------------------------------------------------"
curl -X POST http://localhost:3000/auth/me \
  -H "Content-Type: application/json"

echo ""
echo ""
echo "5. Testing User Registration with Existing Email (should fail)"
echo "-------------------------------------------------------------"
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

echo ""
echo ""
echo "6. Testing User Login with Wrong Password (should fail)"
echo "------------------------------------------------------"
curl -X POST http://localhost:3000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"wrongpassword"}'

echo ""
echo ""
echo "Tests completed!"
echo "Stopping application..."

# Stop the application
kill $APP_PID
wait $APP_PID 2>/dev/null