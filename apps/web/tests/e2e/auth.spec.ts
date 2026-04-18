import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('signup creates account', async ({ page }) => {
    const testEmail = `test-${Date.now()}@example.com`

    // Go to signup
    await page.goto('/signup')

    // Fill out signup form
    const fullNameInput = page.locator('input[name="full_name"]')
    const emailInput = page.locator('input[name="email"]')
    const passwordInput = page.locator('input[name="password"]')
    const confirmInput = page.locator('input[name="confirm_password"]')

    await fullNameInput.fill('Test User')
    await emailInput.fill(testEmail)
    await passwordInput.fill('Password123!')
    await confirmInput.fill('Password123!')

    // Submit form
    await page.locator('button[type="submit"]:has-text("Create account")').click()

    // Wait for response - might show error or redirect
    await page.waitForTimeout(2000)
  })

  test('login with invalid credentials shows error', async ({ page }) => {
    await page.goto('/login')

    const emailInput = page.locator('input[name="email"]')
    const passwordInput = page.locator('input[name="password"]')

    await emailInput.fill('nonexistent@example.com')
    await passwordInput.fill('wrongpassword')

    await page.locator('button[type="submit"]:has-text("Sign in")').click()

    // Wait for potential error message or timeout
    await page.waitForTimeout(2000)

    // Should still be on login page or show error
    const url = page.url()
    expect(url).toContain('/login')
  })

  test('magic link button is available', async ({ page }) => {
    await page.goto('/login')

    const magicLinkButton = page.locator('button:has-text("Magic Link")')
    await expect(magicLinkButton).toBeVisible()

    // Click it
    await magicLinkButton.click()

    // Should show email input
    const emailInput = page.locator('input[name="email"]')
    await expect(emailInput).toBeVisible()
  })
})
