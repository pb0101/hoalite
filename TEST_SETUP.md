# Test Setup Guide

## Quick Start

To run end-to-end tests:

```bash
npm run test:e2e          # Run tests in headless mode
npm run test:e2e:ui       # Run tests with interactive UI
```

## Test User Creation

The test suite automatically creates unique test users during test execution. Each test user is generated with:
- Email: `test-{timestamp}@hoalite.test`
- Password: `TestPassword123!`
- Full Name: `Test User`

### Troubleshooting Test Authentication

#### Issue: "Database error saving new user"

If you see this error when running tests, it means there's a configuration issue with your Supabase project's authentication.

**Solution:**

1. **Option A: Enable Email Auto-Confirmation (Recommended for Testing)**
   - Go to your Supabase project dashboard
   - Navigate to: **Authentication → Providers → Email**
   - Set "Require email confirmation" to **OFF** (for development/testing)
   - Click Save

2. **Option B: Manually Create Test User**
   ```bash
   # Use Supabase CLI to create a test user
   npx supabase gen types typescript --local > types.ts
   
   # Or manually via Supabase dashboard:
   # 1. Go to Authentication → Users
   # 2. Click "Add user"
   # 3. Email: test@hoalite.local
   # 4. Password: TestPassword123!
   # 5. Check "Auto-confirm user"
   ```

3. **Option C: Check Supabase Status**
   - Verify Supabase project is active
   - Check Auth configuration isn't disabled
   - Verify database has enough storage

#### Issue: Tests timeout waiting for authentication

This usually means the signup/login form isn't responding. Check:
- Dev server is running on `http://localhost:3000`
- Supabase connection is working
- No network errors in browser console

**Debug:**
```bash
npm run dev          # In one terminal
npm run test:e2e:ui  # In another terminal to see what's happening
```

## Running Specific Tests

```bash
# Run specific test file
npx playwright test features.spec.ts

# Run specific test
npx playwright test features.spec.ts -g "can view announcements"

# Run with debug mode
npx playwright test --debug

# Generate test report
npx playwright test
open playwright-report/index.html
```

## Test Coverage

The test suite includes:

### features.spec.ts (61 tests)
- Page visibility tests for all 14 main features
- Navigation and sidebar tests
- Button presence and clickability

### workflows.spec.ts (36 tests)  
- Complete user workflows
- Payment flows
- Booking and scheduling
- CSV exports

### error-cases.spec.ts (27 tests)
- Authentication edge cases
- Form validation
- Permission checks
- Data validation
- Empty states
- Session management

## Expected Test Results

- **Total Tests**: 98
- **Target Pass Rate**: 95%+
- **Known Issues**: None

## CI/CD Integration

For GitHub Actions or similar:

```yaml
- name: Install dependencies
  run: npm ci

- name: Start dev server
  run: npm run dev &
  
- name: Wait for server
  run: npx wait-on http://localhost:3000

- name: Run tests
  run: npm run test:e2e
```

## Performance Tips

- Tests run sequentially to avoid auth race conditions
- Each test gets a unique user to prevent conflicts
- Tests are isolated and can run independently
- Browser tracing is enabled for debugging

## Documentation

- See [FEATURE_CHECKLIST.md](./FEATURE_CHECKLIST.md) for complete feature list
- See [TEST_RESULTS.md](./TEST_RESULTS.md) for detailed test analysis
