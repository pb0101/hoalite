#!/bin/bash

# Create a test user via Supabase API
SUPABASE_URL="https://gswnttmropouekbvpxza.supabase.co"
SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdzd250dG1yb3BvdWVrYnZweHphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzODU2MDUsImV4cCI6MjA5MTk2MTYwNX0.6loqXBCHU2atJwrh6Z9lXPs9W2AqAJ54VUton5r9r3c"

TEST_EMAIL="test-e2e@hoalite.test"
TEST_PASSWORD="TestE2E_Password123!"

echo "🔍 Attempting to sign up test user..."

RESPONSE=$(curl -s -X POST "${SUPABASE_URL}/auth/v1/signup" \
  -H "apikey: ${SUPABASE_ANON_KEY}" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"${TEST_EMAIL}\",\"password\":\"${TEST_PASSWORD}\"}")

echo "Response: $RESPONSE"

# Extract user ID from response
USER_ID=$(echo "$RESPONSE" | grep -o '"id":"[^"]*' | head -1 | sed 's/"id":"//')

if [ -z "$USER_ID" ]; then
  echo "❌ Failed to create user. Response: $RESPONSE"
  exit 1
fi

echo "✅ User created successfully!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Email:    ${TEST_EMAIL}"
echo "Password: ${TEST_PASSWORD}"
echo "User ID:  ${USER_ID}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
