import { test as base } from '@playwright/test'

/**
 * Global setup for tests
 * This runs once before all tests
 */

export async function setup() {
  console.log('🔧 Setting up test environment...')

  // We're using dynamic user creation during test execution instead
  // Each test creates its own unique test user via the signup flow

  console.log('✅ Test environment ready')
}
