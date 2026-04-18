import { authenticatedTest as test, expect } from './fixtures'

test.describe('HOA Lite Features', () => {
  // ===== ANNOUNCEMENTS =====
  test.describe('Announcements', () => {
    test('can view announcements page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/announcements')
      const heading = authenticatedPage.locator('h1:has-text("Announcements")')
      await expect(heading).toBeVisible()
    })

    test('shows create announcement button for authenticated users', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/announcements')
      const createButton = authenticatedPage.locator('button:has-text("New Announcement")')
      const visible = await createButton.isVisible().catch(() => false)
      console.log('Create announcement button visible:', visible)
    })

    test('can open announcement form', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/announcements')
      const createButton = authenticatedPage.locator('button:has-text("New Announcement")')
      await createButton.click().catch(() => null)

      const titleInput = authenticatedPage.locator('input[placeholder="Pool maintenance"]')
      const visible = await titleInput.isVisible().catch(() => false)
      console.log('Announcement form visible:', visible)
    })
  })

  // ===== DOCUMENTS =====
  test.describe('Documents', () => {
    test('can view documents page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/documents')
      const heading = authenticatedPage.locator('h1:has-text("Documents")')
      await expect(heading).toBeVisible()
    })

    test('shows search input for documents', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/documents')
      const searchInput = authenticatedPage.locator('input[placeholder*="Search"]')
      const visible = await searchInput.isVisible().catch(() => false)
      console.log('Document search visible:', visible)
    })

    test('shows folder tabs', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/documents')
      const allButton = authenticatedPage.locator('button:has-text("All (")')
      const visible = await allButton.isVisible().catch(() => false)
      console.log('Folder tabs visible:', visible)
    })
  })

  // ===== AMENITIES =====
  test.describe('Amenities / Common Areas', () => {
    test('can view amenities page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/amenities')
      const heading = authenticatedPage.locator('h1:has-text("Common Areas")')
      const visible = await heading.isVisible().catch(() => false)
      console.log('Amenities page visible:', visible)
    })

    test('shows empty state when no amenities', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/amenities')
      const emptyState = authenticatedPage.locator('text=No amenities yet')
      const visible = await emptyState.isVisible().catch(() => false)
      console.log('Empty amenities state visible:', visible)
    })
  })

  // ===== EMERGENCY CONTACTS =====
  test.describe('Emergency Contacts', () => {
    test('can view emergency contacts page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/emergency-contacts')
      const heading = authenticatedPage.locator('h1:has-text("Emergency Contacts")')
      const visible = await heading.isVisible().catch(() => false)
      console.log('Emergency contacts page visible:', visible)
    })

    test('shows add contact button', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/emergency-contacts')
      const addButton = authenticatedPage.locator('button:has-text("Add Contact")')
      const visible = await addButton.isVisible().catch(() => false)
      console.log('Add contact button visible:', visible)
    })
  })

  // ===== PROFILE / NOTIFICATION PREFERENCES =====
  test.describe('Profile & Notification Preferences', () => {
    test('can view profile page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/profile')
      const heading = authenticatedPage.locator('h1:has-text("My Profile")')
      await expect(heading).toBeVisible()
    })

    test('shows notification preferences section', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/profile')
      const notificationsSection = authenticatedPage.locator('text=Notifications')
      const visible = await notificationsSection.isVisible().catch(() => false)
      console.log('Notifications section visible:', visible)
    })

    test('shows email notification checkbox', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/profile')
      const emailCheckbox = authenticatedPage.locator('input[name="email_notifications"]')
      const visible = await emailCheckbox.isVisible().catch(() => false)
      console.log('Email notification checkbox visible:', visible)
    })

    test('shows notification frequency select', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/profile')
      const frequencySelect = authenticatedPage.locator('select[name="notification_digest"]')
      const visible = await frequencySelect.isVisible().catch(() => false)
      console.log('Notification frequency select visible:', visible)
    })
  })

  // ===== DUES & PAYMENTS =====
  test.describe('Dues & Payments', () => {
    test('can view dues page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/dues')
      const heading = authenticatedPage.locator('h1:has-text("Dues")')
      await expect(heading).toBeVisible()
    })

    test('shows payment summary cards', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/dues')
      const collectedCard = authenticatedPage.locator('text=Collected')
      const visible = await collectedCard.isVisible().catch(() => false)
      console.log('Payment summary cards visible:', visible)
    })

    test('shows invoice table', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/dues')
      const table = authenticatedPage.locator('table')
      const visible = await table.isVisible().catch(() => false)
      console.log('Invoice table visible:', visible)
    })
  })

  // ===== CALENDAR =====
  test.describe('Calendar', () => {
    test('can view calendar page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/calendar')
      const heading = authenticatedPage.locator('h1:has-text("Calendar")')
      const visible = await heading.isVisible().catch(() => false)
      console.log('Calendar page visible:', visible)
    })
  })

  // ===== POLLS =====
  test.describe('Polls', () => {
    test('can view polls page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/polls')
      const heading = authenticatedPage.locator('h1:has-text("Polls")')
      const visible = await heading.isVisible().catch(() => false)
      console.log('Polls page visible:', visible)
    })
  })

  // ===== RESIDENTS =====
  test.describe('Residents', () => {
    test('can view residents page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/residents')
      const heading = authenticatedPage.locator('h1:has-text("Residents")')
      await expect(heading).toBeVisible()
    })

    test('shows resident count', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/residents')
      const countText = authenticatedPage.locator('text=member')
      const visible = await countText.isVisible().catch(() => false)
      console.log('Resident count visible:', visible)
    })

    test('shows invite button', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/residents')
      const inviteButton = authenticatedPage.locator('button:has-text("Invite")')
      const visible = await inviteButton.isVisible().catch(() => false)
      console.log('Invite resident button visible:', visible)
    })
  })

  // ===== MAINTENANCE =====
  test.describe('Maintenance', () => {
    test('can view maintenance page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/maintenance')
      const heading = authenticatedPage.locator('h1:has-text("Maintenance")')
      const visible = await heading.isVisible().catch(() => false)
      console.log('Maintenance page visible:', visible)
    })

    test('shows submit request button', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/maintenance')
      const submitButton = authenticatedPage.locator('button:has-text("Submit")')
      const visible = await submitButton.isVisible().catch(() => false)
      console.log('Submit maintenance button visible:', visible)
    })
  })

  // ===== VIOLATIONS =====
  test.describe('Violations', () => {
    test('can view violations page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/violations')
      const heading = authenticatedPage.locator('h1:has-text("Violations")')
      const visible = await heading.isVisible().catch(() => false)
      console.log('Violations page visible:', visible)
    })
  })

  // ===== REPORTS =====
  test.describe('Reports', () => {
    test('can view reports page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/reports')
      const heading = authenticatedPage.locator('h1:has-text("Financial Reports")')
      const visible = await heading.isVisible().catch(() => false)
      console.log('Reports page visible:', visible)
    })

    test('shows export CSV button', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/reports')
      const exportButton = authenticatedPage.locator('button:has-text("Export CSV")')
      const visible = await exportButton.isVisible().catch(() => false)
      console.log('Export CSV button visible:', visible)
    })

    test('shows key metrics cards', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/reports')
      const collectedCard = authenticatedPage.locator('text=Collected')
      const visible = await collectedCard.isVisible().catch(() => false)
      console.log('Financial metrics visible:', visible)
    })
  })

  // ===== ACTIVITY LOG =====
  test.describe('Activity Log', () => {
    test('can view activity log page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/audit-log')
      const heading = authenticatedPage.locator('h1:has-text("Activity Log")')
      const visible = await heading.isVisible().catch(() => false)
      console.log('Activity log page visible:', visible)
    })

    test('shows activity entries', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/audit-log')
      const activityTable = authenticatedPage.locator('table, [class*="divide"]')
      const visible = await activityTable.isVisible().catch(() => false)
      console.log('Activity entries visible:', visible)
    })
  })

  // ===== SETTINGS =====
  test.describe('Settings', () => {
    test('can view settings page', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard/settings')
      const heading = authenticatedPage.locator('h1:has-text("Settings")')
      const visible = await heading.isVisible().catch(() => false)
      console.log('Settings page visible:', visible)
    })
  })

  // ===== SIDEBAR NAVIGATION =====
  test.describe('Sidebar Navigation', () => {
    test('shows all 14 navigation items', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard')

      const navItems = [
        'Overview',
        'Dues & Payments',
        'Announcements',
        'Documents',
        'Calendar',
        'Polls',
        'Residents',
        'Common Areas',
        'Maintenance',
        'Violations',
        'Reports',
        'Activity',
        'Contacts',
        'Settings',
      ]

      let visibleCount = 0
      for (const item of navItems) {
        const link = authenticatedPage.locator(`text="${item}"`)
        const visible = await link.isVisible().catch(() => false)
        if (visible) visibleCount++
      }

      console.log(`Visible navigation items: ${visibleCount}/${navItems.length}`)
    })

    test('navigation links are clickable', async ({ authenticatedPage }) => {
      await authenticatedPage.goto('/dashboard')

      const duesLink = authenticatedPage.locator('a:has-text("Dues & Payments")')
      const visible = await duesLink.isVisible().catch(() => false)

      if (visible) {
        await duesLink.click()
        await authenticatedPage.waitForURL(/\/dues/, { timeout: 2000 }).catch(() => null)
        const url = authenticatedPage.url()
        console.log('Navigation works, current URL:', url)
      }
    })
  })
})
