import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/site-events', route => route.fulfill({ json: {} }))
})

test('newsletter channels stay independent and never enrol a visitor on page load', async ({ page }) => {
  const requests: unknown[] = []
  await page.route('**/api/newsletter/subscribe', route => {
    requests.push(route.request().postDataJSON())
    return route.fulfill({ status: 202, json: { state: 'check_email' } })
  })
  await page.goto('/#newsletters', { waitUntil: 'domcontentloaded' })
  const section = page.locator('#newsletters')
  await expect(section.getByRole('link', { name: /DevHacks/ })).toHaveAttribute('href', 'https://www.linkedin.com/newsletters/7091880540613550080/')
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 960 })
    expect(await section.evaluate(n => n.scrollWidth - n.clientWidth)).toBe(0)
  }
  expect(requests).toEqual([])
  const email = section.getByLabel('Email address for Conversion Notes')
  if (await email.count()) {
    const submit = section.getByRole('button', { name: 'Subscribe by email' })
    await email.fill('invalid')
    await submit.click()
    await expect(section.getByRole('status')).toHaveText('Enter a valid email address.')
    expect(requests).toEqual([])
    await email.fill('reader@example.test')
    await submit.click()
    await expect(section.getByRole('status')).toContainText('one hour')
    expect(requests).toEqual([{ action: 'subscribe', email: 'reader@example.test', website: '' }])
    await section.getByRole('button', { name: 'Use a different email' }).click()
    await expect(email).toBeEmpty()
  } else {
    await expect(section.getByRole('status')).toContainText('temporarily unavailable')
  }
})

test('the confirmation token is cleared before manual opt-in, with no trackers', async ({ page }) => {
  const token = 'a'.repeat(64)
  const posts: unknown[] = []
  const leaks: string[] = []
  page.on('request', req => {
    if (req.url().includes(token) || /googletagmanager|google-analytics|api\/site-events/.test(req.url())) leaks.push(req.url())
  })
  await page.route('**/api/newsletter/subscribe', route => {
    posts.push(route.request().postDataJSON())
    return route.fulfill({ json: { state: 'confirmed' } })
  })
  await page.goto('/newsletter/confirm#' + token, { waitUntil: 'domcontentloaded' })
  const confirm = page.getByRole('button', { name: 'Confirm subscription' })
  await expect(confirm).toBeEnabled({ timeout: 45_000 })
  await expect(page).toHaveURL(/\/newsletter\/confirm$/)
  expect(posts).toEqual([])
  await confirm.click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('You’re subscribed.')
  expect(posts).toEqual([{ action: 'confirm', token }])
  expect(leaks).toEqual([])
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('link', { name: 'Request a new link' })).toHaveAttribute('href', '/#newsletters', { timeout: 45_000 })
  expect(posts).toHaveLength(1)
})

test('Contact never loads Calendly until requested and retains the direct link', async ({ page }) => {
  let frames = 0
  await page.route('https://calendly.com/**', route => {
    frames++
    return route.fulfill({ contentType: 'text/html', body: '<p>Test availability</p>' })
  })
  await page.goto('/contact#book-a-call', { waitUntil: 'domcontentloaded' })
  const section = page.locator('#book-a-call')
  await expect(section.getByRole('link', { name: /Calendly/ })).toHaveAttribute('href', 'https://calendly.com/ghufranhasan/1-1-consultation-call')
  expect(frames).toBe(0)
  const show = section.getByRole('button', { name: 'Show available times' })
  if (await show.count()) {
    await show.click()
    await expect(section.locator('iframe')).toHaveAttribute('src', /background_color=0a1332&text_color=fefefe&primary_color=ff8403/)
    await expect(section.getByRole('status')).toHaveText('Calendar loaded.')
    expect(frames).toBe(1)
    await section.getByRole('button', { name: 'Close calendar' }).click()
    await expect(section.locator('iframe')).toHaveCount(0)
  }
})
