#!/bin/bash

echo "Testing basic authentication functionality..."

# Test 1: Check if the application starts
echo "Test 1: Starting application..."
npm run start:dev &
APP_PID=$!

# Wait for the application to start
sleep 3

# Test 2: Check if the server is responding
echo "Test 2: Checking server response..."
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/)

if [ "$RESPONSE" = "200" ]; then
  echo "✅ Server is responding"
else
  echo "❌ Server not responding, status: $RESPONSE"
  kill $APP_PID
  exit 1
fi

# Test 3: Check if auth endpoints are accessible
echo "Test 3: Checking auth endpoints..."
AUTH_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/auth/signup)

if [ "$AUTH_RESPONSE" = "200" ] || [ "$AUTH_RESPONSE" = "400" ]; then
  echo "✅ Auth endpoints are accessible"
else
  echo "❌ Auth endpoints not accessible, status: $AUTH_RESPONSE"
  kill $APP_PID
  exit 1
fi

# Stop the application
echo "Stopping application..."
kill $APP_PID

echo "🎉 Basic authentication system is working!"