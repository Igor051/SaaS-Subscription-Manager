#!/bin/bash

# Test script for the improved authentication system

echo "Testing improved authentication system..."

# Start the application in the background
echo "Starting application..."
npm run start:dev &
APP_PID=$!

# Wait for the application to start
sleep 5

# Test 1: Sign up a new user
echo "Test 1: Signing up a new user..."
SIGNUP_RESPONSE=$(curl -s -X POST \
  http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }')

echo "Sign up response: $SIGNUP_RESPONSE"

# Extract access token from response
ACCESS_TOKEN=$(echo $SIGNUP_RESPONSE | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)

if [ -z "$ACCESS_TOKEN" ]; then
  echo "❌ Sign up failed - no access token received"
  kill $APP_PID
  exit 1
else
  echo "✅ Sign up successful - access token received"
fi

# Test 2: Sign in with the same user
echo "Test 2: Signing in with the same user..."
SIGNIN_RESPONSE=$(curl -s -X POST \
  http://localhost:3000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }')

echo "Sign in response: $SIGNIN_RESPONSE"

# Extract access token from sign in response
SIGNIN_ACCESS_TOKEN=$(echo $SIGNIN_RESPONSE | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)

if [ -z "$SIGNIN_ACCESS_TOKEN" ]; then
  echo "❌ Sign in failed - no access token received"
  kill $APP_PID
  exit 1
else
  echo "✅ Sign in successful - access token received"
fi

# Test 3: Access protected route with valid token
echo "Test 3: Accessing protected route with valid token..."
PROTECTED_RESPONSE=$(curl -s -X GET \
  http://localhost:3000/auth/me \
  -H "Authorization: Bearer $SIGNIN_ACCESS_TOKEN")

echo "Protected route response: $PROTECTED_RESPONSE"

if [[ "$PROTECTED_RESPONSE" == *"authenticated"* ]]; then
  echo "✅ Protected route access successful"
else
  echo "❌ Protected route access failed"
  kill $APP_PID
  exit 1
fi

# Test 4: Try to sign up with existing email
echo "Test 4: Trying to sign up with existing email..."
EXISTING_SIGNUP_RESPONSE=$(curl -s -X POST \
  http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }')

echo "Existing user sign up response: $EXISTING_SIGNUP_RESPONSE"

if [[ "$EXISTING_SIGNUP_RESPONSE" == *"already exists"* ]]; then
  echo "✅ Existing user detection working correctly"
else
  echo "❌ Existing user detection not working"
  kill $APP_PID
  exit 1
fi

# Test 5: Try to sign in with wrong password
echo "Test 5: Trying to sign in with wrong password..."
WRONG_PASSWORD_RESPONSE=$(curl -s -X POST \
  http://localhost:3000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "WrongPassword123!"
  }')

echo "Wrong password response: $WRONG_PASSWORD_RESPONSE"

if [[ "$WRONG_PASSWORD_RESPONSE" == *"Invalid credentials"* ]]; then
  echo "✅ Wrong password detection working correctly"
else
  echo "❌ Wrong password detection not working"
  kill $APP_PID
  exit 1
fi

# Test 6: Try to access protected route without token
echo "Test 6: Trying to access protected route without token..."
NO_TOKEN_RESPONSE=$(curl -s -X GET \
  http://localhost:3000/auth/me)

echo "No token response: $NO_TOKEN_RESPONSE"

if [[ "$NO_TOKEN_RESPONSE" == *"Unauthorized"* ]] || [[ "$NO_TOKEN_RESPONSE" == *"Forbidden"* ]]; then
  echo "✅ Protected route access without token correctly blocked"
else
  echo "❌ Protected route access without token not blocked"
  kill $APP_PID
  exit 1
fi

# Stop the application
echo "Stopping application..."
kill $APP_PID

echo "🎉 All tests passed! The improved authentication system is working correctly."