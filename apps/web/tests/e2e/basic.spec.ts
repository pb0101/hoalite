import { test, expect } from '@playwright/test'

test('login page loads', async ({ page }) => {
  await page.goto('/login')
  expect(page.url()).toContain('/login')
  await expect(page.locator('text=HOA Lite')).toBeVisible()
  await expect(page.locator('text=Sign in to your community')).toBeVisible()
})

test('signup page loads', async ({ page }) => {
  await page.goto('/signup')
  expect(page.url()).toContain('/signup')
  await expect(page.locator('text=HOA Lite')).toBeVisible()
  await expect(page.locator('text=Create your account')).toBeVisible()
})

test('dashboard redirects to login when not authenticated', async ({ page }) => {
  await page.goto('/dashboard')
  expect(page.url()).toContain('/login')
})

test('profile redirects to login when not authenticated', async ({ page }) => {
  await page.goto('/dashboard/profile')
  expect(page.url()).toContain('/login')
})

test('login form submits', async ({ page }) => {
  await page.goto('/login')

  const emailInput = page.locator('input[name="email"]')
  const passwordInput = page.locator('input[name="password"]')

  await emailInput.fill('test@example.com')
  await passwordInput.fill('password123')

  // Should be able to submit the form
  await page.locator('button[type="submit"]').click()

  // Wait a bit for potential error or redirect
  await page.waitForTimeout(1000)
})
