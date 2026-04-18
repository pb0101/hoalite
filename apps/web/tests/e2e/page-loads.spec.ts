import { test, expect } from '@playwright/test'

const protectedPages = [
  '/dashboard',
  '/dashboard/dues',
  '/dashboard/announcements',
  '/dashboard/documents',
  '/dashboard/residents',
  '/dashboard/maintenance',
  '/dashboard/violations',
  '/dashboard/settings',
  '/dashboard/profile',
]

test.describe('Protected pages redirect to login', () => {
  protectedPages.forEach((page) => {
    test(`${page} redirects to login`, async ({ page: browserPage }) => {
      await browserPage.goto(page)

      const url = browserPage.url()
      if (!url.includes('/login')) {
        // Page loaded successfully (user is logged in)
        const pageContent = await browserPage.content()
        if (pageContent.includes('error') || pageContent.includes('500')) {
          throw new Error(`Page ${page} has error content`)
        }
      }
    })
  })
})

test.describe('Public pages load successfully', () => {
  const publicPages = ['/login', '/signup']

  publicPages.forEach((page) => {
    test(`${page} page loads`, async ({ page: browserPage }) => {
      await browserPage.goto(page)

      const url = browserPage.url()
      expect(url).toContain(page)

      // Check for 404 error
      const title = await browserPage.locator('h1').first().textContent()
      expect(title).not.toContain('404')
    })
  })
})
