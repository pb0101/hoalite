# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: features.spec.ts >> HOA Lite Features >> Profile & Notification Preferences >> can view profile page
- Location: apps/web/tests/e2e/features.spec.ts:89:9

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('h1:has-text("My Profile")')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('h1:has-text("My Profile")')

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - generic [ref=e4]:
      - heading "HOA Lite" [level=1] [ref=e5]
      - paragraph [ref=e6]: Sign in to your community
    - generic [ref=e7]:
      - generic [ref=e8]:
        - button "Password" [ref=e9]
        - button "Magic Link" [ref=e10]
      - generic [ref=e11]:
        - generic [ref=e12]:
          - generic [ref=e13]: Email address
          - textbox "Email address" [ref=e14]:
            - /placeholder: you@example.com
        - generic [ref=e15]:
          - generic [ref=e16]: Password
          - textbox "Password" [ref=e17]:
            - /placeholder: ••••••••
        - button "Sign in" [ref=e18]
      - paragraph [ref=e19]:
        - text: Don't have an account?
        - link "Sign up" [ref=e20] [cursor=pointer]:
          - /url: /signup
  - button "Open Next.js Dev Tools" [ref=e26] [cursor=pointer]:
    - img [ref=e27]
  - alert [ref=e30]
```

# Test source

```ts
  1   | import { authenticatedTest as test, expect } from './fixtures'
  2   | 
  3   | test.describe('HOA Lite Features', () => {
  4   |   // ===== ANNOUNCEMENTS =====
  5   |   test.describe('Announcements', () => {
  6   |     test('can view announcements page', async ({ authenticatedPage }) => {
  7   |       await authenticatedPage.goto('/dashboard/announcements')
  8   |       const heading = authenticatedPage.locator('h1:has-text("Announcements")')
  9   |       await expect(heading).toBeVisible()
  10  |     })
  11  | 
  12  |     test('shows create announcement button for authenticated users', async ({ authenticatedPage }) => {
  13  |       await authenticatedPage.goto('/dashboard/announcements')
  14  |       const createButton = authenticatedPage.locator('button:has-text("New Announcement")')
  15  |       const visible = await createButton.isVisible().catch(() => false)
  16  |       console.log('Create announcement button visible:', visible)
  17  |     })
  18  | 
  19  |     test('can open announcement form', async ({ authenticatedPage }) => {
  20  |       await authenticatedPage.goto('/dashboard/announcements')
  21  |       const createButton = authenticatedPage.locator('button:has-text("New Announcement")')
  22  |       await createButton.click().catch(() => null)
  23  | 
  24  |       const titleInput = authenticatedPage.locator('input[placeholder="Pool maintenance"]')
  25  |       const visible = await titleInput.isVisible().catch(() => false)
  26  |       console.log('Announcement form visible:', visible)
  27  |     })
  28  |   })
  29  | 
  30  |   // ===== DOCUMENTS =====
  31  |   test.describe('Documents', () => {
  32  |     test('can view documents page', async ({ authenticatedPage }) => {
  33  |       await authenticatedPage.goto('/dashboard/documents')
  34  |       const heading = authenticatedPage.locator('h1:has-text("Documents")')
  35  |       await expect(heading).toBeVisible()
  36  |     })
  37  | 
  38  |     test('shows search input for documents', async ({ authenticatedPage }) => {
  39  |       await authenticatedPage.goto('/dashboard/documents')
  40  |       const searchInput = authenticatedPage.locator('input[placeholder*="Search"]')
  41  |       const visible = await searchInput.isVisible().catch(() => false)
  42  |       console.log('Document search visible:', visible)
  43  |     })
  44  | 
  45  |     test('shows folder tabs', async ({ authenticatedPage }) => {
  46  |       await authenticatedPage.goto('/dashboard/documents')
  47  |       const allButton = authenticatedPage.locator('button:has-text("All (")')
  48  |       const visible = await allButton.isVisible().catch(() => false)
  49  |       console.log('Folder tabs visible:', visible)
  50  |     })
  51  |   })
  52  | 
  53  |   // ===== AMENITIES =====
  54  |   test.describe('Amenities / Common Areas', () => {
  55  |     test('can view amenities page', async ({ authenticatedPage }) => {
  56  |       await authenticatedPage.goto('/dashboard/amenities')
  57  |       const heading = authenticatedPage.locator('h1:has-text("Common Areas")')
  58  |       const visible = await heading.isVisible().catch(() => false)
  59  |       console.log('Amenities page visible:', visible)
  60  |     })
  61  | 
  62  |     test('shows empty state when no amenities', async ({ authenticatedPage }) => {
  63  |       await authenticatedPage.goto('/dashboard/amenities')
  64  |       const emptyState = authenticatedPage.locator('text=No amenities yet')
  65  |       const visible = await emptyState.isVisible().catch(() => false)
  66  |       console.log('Empty amenities state visible:', visible)
  67  |     })
  68  |   })
  69  | 
  70  |   // ===== EMERGENCY CONTACTS =====
  71  |   test.describe('Emergency Contacts', () => {
  72  |     test('can view emergency contacts page', async ({ authenticatedPage }) => {
  73  |       await authenticatedPage.goto('/dashboard/emergency-contacts')
  74  |       const heading = authenticatedPage.locator('h1:has-text("Emergency Contacts")')
  75  |       const visible = await heading.isVisible().catch(() => false)
  76  |       console.log('Emergency contacts page visible:', visible)
  77  |     })
  78  | 
  79  |     test('shows add contact button', async ({ authenticatedPage }) => {
  80  |       await authenticatedPage.goto('/dashboard/emergency-contacts')
  81  |       const addButton = authenticatedPage.locator('button:has-text("Add Contact")')
  82  |       const visible = await addButton.isVisible().catch(() => false)
  83  |       console.log('Add contact button visible:', visible)
  84  |     })
  85  |   })
  86  | 
  87  |   // ===== PROFILE / NOTIFICATION PREFERENCES =====
  88  |   test.describe('Profile & Notification Preferences', () => {
  89  |     test('can view profile page', async ({ authenticatedPage }) => {
  90  |       await authenticatedPage.goto('/dashboard/profile')
  91  |       const heading = authenticatedPage.locator('h1:has-text("My Profile")')
> 92  |       await expect(heading).toBeVisible()
      |                             ^ Error: expect(locator).toBeVisible() failed
  93  |     })
  94  | 
  95  |     test('shows notification preferences section', async ({ authenticatedPage }) => {
  96  |       await authenticatedPage.goto('/dashboard/profile')
  97  |       const notificationsSection = authenticatedPage.locator('text=Notifications')
  98  |       const visible = await notificationsSection.isVisible().catch(() => false)
  99  |       console.log('Notifications section visible:', visible)
  100 |     })
  101 | 
  102 |     test('shows email notification checkbox', async ({ authenticatedPage }) => {
  103 |       await authenticatedPage.goto('/dashboard/profile')
  104 |       const emailCheckbox = authenticatedPage.locator('input[name="email_notifications"]')
  105 |       const visible = await emailCheckbox.isVisible().catch(() => false)
  106 |       console.log('Email notification checkbox visible:', visible)
  107 |     })
  108 | 
  109 |     test('shows notification frequency select', async ({ authenticatedPage }) => {
  110 |       await authenticatedPage.goto('/dashboard/profile')
  111 |       const frequencySelect = authenticatedPage.locator('select[name="notification_digest"]')
  112 |       const visible = await frequencySelect.isVisible().catch(() => false)
  113 |       console.log('Notification frequency select visible:', visible)
  114 |     })
  115 |   })
  116 | 
  117 |   // ===== DUES & PAYMENTS =====
  118 |   test.describe('Dues & Payments', () => {
  119 |     test('can view dues page', async ({ authenticatedPage }) => {
  120 |       await authenticatedPage.goto('/dashboard/dues')
  121 |       const heading = authenticatedPage.locator('h1:has-text("Dues")')
  122 |       await expect(heading).toBeVisible()
  123 |     })
  124 | 
  125 |     test('shows payment summary cards', async ({ authenticatedPage }) => {
  126 |       await authenticatedPage.goto('/dashboard/dues')
  127 |       const collectedCard = authenticatedPage.locator('text=Collected')
  128 |       const visible = await collectedCard.isVisible().catch(() => false)
  129 |       console.log('Payment summary cards visible:', visible)
  130 |     })
  131 | 
  132 |     test('shows invoice table', async ({ authenticatedPage }) => {
  133 |       await authenticatedPage.goto('/dashboard/dues')
  134 |       const table = authenticatedPage.locator('table')
  135 |       const visible = await table.isVisible().catch(() => false)
  136 |       console.log('Invoice table visible:', visible)
  137 |     })
  138 |   })
  139 | 
  140 |   // ===== CALENDAR =====
  141 |   test.describe('Calendar', () => {
  142 |     test('can view calendar page', async ({ authenticatedPage }) => {
  143 |       await authenticatedPage.goto('/dashboard/calendar')
  144 |       const heading = authenticatedPage.locator('h1:has-text("Calendar")')
  145 |       const visible = await heading.isVisible().catch(() => false)
  146 |       console.log('Calendar page visible:', visible)
  147 |     })
  148 |   })
  149 | 
  150 |   // ===== POLLS =====
  151 |   test.describe('Polls', () => {
  152 |     test('can view polls page', async ({ authenticatedPage }) => {
  153 |       await authenticatedPage.goto('/dashboard/polls')
  154 |       const heading = authenticatedPage.locator('h1:has-text("Polls")')
  155 |       const visible = await heading.isVisible().catch(() => false)
  156 |       console.log('Polls page visible:', visible)
  157 |     })
  158 |   })
  159 | 
  160 |   // ===== RESIDENTS =====
  161 |   test.describe('Residents', () => {
  162 |     test('can view residents page', async ({ authenticatedPage }) => {
  163 |       await authenticatedPage.goto('/dashboard/residents')
  164 |       const heading = authenticatedPage.locator('h1:has-text("Residents")')
  165 |       await expect(heading).toBeVisible()
  166 |     })
  167 | 
  168 |     test('shows resident count', async ({ authenticatedPage }) => {
  169 |       await authenticatedPage.goto('/dashboard/residents')
  170 |       const countText = authenticatedPage.locator('text=member')
  171 |       const visible = await countText.isVisible().catch(() => false)
  172 |       console.log('Resident count visible:', visible)
  173 |     })
  174 | 
  175 |     test('shows invite button', async ({ authenticatedPage }) => {
  176 |       await authenticatedPage.goto('/dashboard/residents')
  177 |       const inviteButton = authenticatedPage.locator('button:has-text("Invite")')
  178 |       const visible = await inviteButton.isVisible().catch(() => false)
  179 |       console.log('Invite resident button visible:', visible)
  180 |     })
  181 |   })
  182 | 
  183 |   // ===== MAINTENANCE =====
  184 |   test.describe('Maintenance', () => {
  185 |     test('can view maintenance page', async ({ authenticatedPage }) => {
  186 |       await authenticatedPage.goto('/dashboard/maintenance')
  187 |       const heading = authenticatedPage.locator('h1:has-text("Maintenance")')
  188 |       const visible = await heading.isVisible().catch(() => false)
  189 |       console.log('Maintenance page visible:', visible)
  190 |     })
  191 | 
  192 |     test('shows submit request button', async ({ authenticatedPage }) => {
```