import { test as base, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

export { expect }

export const testUser = {
  email: 'test@example.com',
  password: 'TestPassword123!',
}

export const authenticatedTest = base.extend<{ authenticatedPage: Page }>({
  authenticatedPage: async ({ page }, use) => {
    // Try to login with test credentials
    await page.goto('/login')

    const emailInput = page.locator('input[name="email"]')
    const passwordInput = page.locator('input[name="password"]')

    await emailInput.fill(testUser.email)
    await passwordInput.fill(testUser.password)

    await page.locator('button[type="submit"]:has-text("Sign in")').click()

    // Wait for either redirect to dashboard or error
    await page.waitForURL(/\/(dashboard|login)/, { timeout: 5000 }).catch(() => null)

    await use(page)
  },
})
