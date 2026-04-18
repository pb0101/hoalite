import { test as base, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

export { expect }

const generateTestEmail = () => {
  // Use timestamp to create unique email for each test run
  const timestamp = Date.now()
  return `test-${timestamp}@hoalite.test`
}

export const testUser = {
  email: generateTestEmail(),
  password: 'TestPassword123!',
  fullName: 'Test User',
}

export const authenticatedTest = base.extend<{ authenticatedPage: Page }>({
  authenticatedPage: async ({ page }, use) => {
    // First, try to sign up with a unique test email
    console.log(`📝 Setting up test user: ${testUser.email}`)

    await page.goto('/signup')

    // Check if signup form is visible
    const fullNameInput = page.locator('input[name="full_name"]')
    const emailInput = page.locator('input[name="email"]')
    const passwordInput = page.locator('input[name="password"]')
    const confirmInput = page.locator('input[name="confirm_password"]')

    const signupVisible = await fullNameInput.isVisible().catch(() => false)

    if (signupVisible) {
      // Fill out signup form
      await fullNameInput.fill(testUser.fullName)
      await emailInput.fill(testUser.email)
      await passwordInput.fill(testUser.password)
      await confirmInput.fill(testUser.password)

      // Submit form
      await page.locator('button[type="submit"]:has-text("Create account")').click()

      // Wait for redirect to dashboard or stay on page
      await page.waitForURL(/\/(dashboard|signup|login)/, { timeout: 5000 }).catch(() => null)

      const url = page.url()
      console.log(`  After signup, URL: ${url}`)
    } else {
      // Signup form not available, try login instead
      console.log('  Signup form not available, attempting login...')
      await page.goto('/login')

      const loginEmailInput = page.locator('input[name="email"]')
      const loginPasswordInput = page.locator('input[name="password"]')

      await loginEmailInput.fill(testUser.email)
      await loginPasswordInput.fill(testUser.password)

      await page.locator('button[type="submit"]:has-text("Sign in")').click()

      // Wait for either redirect to dashboard or error
      await page.waitForURL(/\/(dashboard|login)/, { timeout: 5000 }).catch(() => null)
    }

    await use(page)
  },
})
