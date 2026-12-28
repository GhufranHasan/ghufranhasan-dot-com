import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { writeFileSync } from 'node:fs'

type CapturedEvent = {
  eventName: string
  path: string
  metadata: Record<string, unknown>
  attribution?: Record<string, unknown>
}
test.afterEach(async ({ page }, info) => {
  if (info.status === info.expectedStatus || page.isClosed()) return
  const file = info.outputPath('consent-debug.json')
  writeFileSync(
    file,
    JSON.stringify(
      await page.evaluate(() => ({
        signal: localStorage.getItem('gh_visitor_signal'),
        activeTag: document.activeElement?.tagName,
        heading: document.querySelector('h1')?.textContent,
      }))
    )
  )
  await info.attach('consent-debug.json', { contentType: 'application/json', path: file })
})
async function intercept(page: Page) {
  const events: CapturedEvent[] = []
  const google: string[] = []
  const referrers: string[] = []
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/site-events', async (route) => {
    events.push(route.request().postDataJSON())
    referrers.push(route.request().headers().referer || '')
    await route.fulfill({ status: 201, contentType: 'application/json', body: '{"accepted":true}' })
  })
  await page.route(
    /https:\/\/.*(googletagmanager|google-analytics|doubleclick)\.(com|net)\//,
    async (route) => {
      google.push(route.request().url())
      await route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: '/* Isolated consent QA; no external tracking. */',
      })
    }
  )
  return { events, google, referrers }
}
const banner = (page: Page) => page.getByRole('complementary', { name: 'Cookie consent' })
const profile = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('gh_visitor_signal') || 'null'))
async function acceptAnalytics(page: Page) {
  await banner(page).getByRole('button', { name: 'Customize Preferences' }).click()
  const modal = page.getByRole('dialog', { name: 'Cookie preferences' })
  await modal.getByRole('checkbox', { name: /^Analytics/ }).check()
  await modal.getByRole('button', { name: 'Save Preferences' }).click()
  await expect(banner(page)).toHaveCount(0)
  await expect.poll(() => profile(page)).not.toBeNull()
}
async function settings(page: Page) {
  const dismiss = page.getByRole('button', { name: 'Dismiss suggested next step' })
  if (await dismiss.count()) await dismiss.click()
  await page.getByRole('button', { name: 'Cookie settings', exact: true }).click()
  return page.getByRole('dialog', { name: 'Cookie preferences' })
}

test('before a choice no events, Google requests, profile or tracking identifiers exist', async ({
  page,
}) => {
  const tracked = await intercept(page)
  await page.addInitScript(() => {
    localStorage.setItem('gh_site_visitor_id', 'legacy-test-only')
    sessionStorage.setItem('gh_site_session_id', 'legacy-test-only')
  })
  await page.goto('/')
  await expect(banner(page)).toBeVisible()
  await expect(page.locator('#home h1')).toBeVisible()
  await page.getByRole('button', { name: 'Open navigation menu' }).count()
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('gh_site_visitor_id')))
    .toBeNull()
  await page.goto('/pricing')
  await expect(banner(page)).toBeVisible()
  await page.waitForTimeout(600)
  expect(tracked.events).toEqual([])
  expect(tracked.google).toEqual([])
  expect(await profile(page)).toBeNull()
  expect(
    (await page.context().cookies()).some((cookie) => cookie.name.startsWith('_ga'))
  ).toBeFalsy()
})

test('essential-only persists and enquiry controls work without optional tracking', async ({
  page,
}) => {
  const tracked = await intercept(page)
  await page.goto('/free-audit?intent=audit')
  await banner(page).getByRole('button', { name: 'Essential Only', exact: true }).click()
  await expect(banner(page)).toHaveCount(0)
  await page.getByLabel('Full Name', { exact: true }).fill('Private QA Name')
  await page.getByLabel('Email Address', { exact: true }).fill('private@example.test')
  await page.reload()
  await expect(banner(page)).toHaveCount(0)
  await expect(page.getByRole('radio', { name: /Conversion Audit/ })).toBeChecked()
  expect(tracked.events).toEqual([])
  expect(tracked.google).toEqual([])
  expect(await profile(page)).toBeNull()
  const consent = (await page.context().cookies()).find((cookie) => cookie.name === 'gh_consent')!
  expect(consent.sameSite).toBe('Lax')
  expect(consent.secure).toBeTruthy()
})

test('analytics-only records capped interest, no attribution or PII, and recommends a real development brief', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const tracked = await intercept(page)
  await page.goto(
    '/nextjs-developer?utm_source=linkedin&utm_campaign=development&email=private@example.test'
  )
  await acceptAnalytics(page)
  await expect
    .poll(() => tracked.events.some((event) => event.eventName === 'service_view'))
    .toBeTruthy()
  await page.goto('/work')
  await expect.poll(async () => (await profile(page))?.routeCounts?.['/work']).toBe(1)
  await page.goto('/pricing')
  await expect.poll(async () => (await profile(page))?.engagementMetrics.pricingViewed).toBeTruthy()
  const suggestion = page.getByRole('complementary', { name: 'Suggested next step' })
  await expect(suggestion).toHaveAttribute('data-adaptive-segment', 'development')
  const link = suggestion.getByRole('link', { name: 'Send a Next.js Project Brief' })
  await expect(link).toHaveAttribute(
    'href',
    'mailto:ghufran@ghufranhasan.com?subject=Next.js%20project%20brief'
  )
  await link.evaluate((node) => node.addEventListener('click', (event) => event.preventDefault()))
  await link.click()
  await expect
    .poll(async () => (await profile(page)).engagementMetrics.ctaClicks)
    .toBeGreaterThan(0)
  const signal = await profile(page)
  expect(signal.intentScores.development).toBeGreaterThanOrEqual(12)
  expect(signal.attribution).toBeUndefined()
  expect(JSON.stringify(signal)).not.toContain('private@example.test')
  expect(JSON.stringify(tracked.events)).not.toContain('private@example.test')
  expect(tracked.referrers.every((referrer) => referrer === '')).toBeTruthy()
  expect(
    tracked.events.every((event) => !event.path.includes('?') && !event.attribution)
  ).toBeTruthy()
  await page.goto('/free-audit')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Send a Next.js project brief')
})

test('marketing can be revoked independently, then full withdrawal stops requests and clears signals', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const tracked = await intercept(page)
  await page.goto(
    '/pricing?utm_source=linkedin&utm_medium=social&utm_campaign=audit-2026&email=private@example.test'
  )
  await banner(page).getByRole('button', { name: 'Accept All', exact: true }).click()
  await expect.poll(async () => (await profile(page))?.attribution?.utm_source).toBe('linkedin')
  expect(JSON.stringify(await profile(page))).not.toContain('private@example.test')
  let modal = await settings(page)
  await modal.getByRole('checkbox', { name: /^Marketing/ }).uncheck()
  await modal.getByRole('button', { name: 'Save Preferences' }).click()
  await expect.poll(async () => (await profile(page))?.attribution).toBeUndefined()
  modal = await settings(page)
  await modal.getByRole('button', { name: 'Essential Only', exact: true }).click()
  await expect.poll(() => profile(page)).toBeNull()
  expect(await page.evaluate(() => sessionStorage.getItem('gh_site_session_id'))).toBeNull()
  const eventCount = tracked.events.length
  const googleCount = tracked.google.length
  await page.goto('/linkedin-lead-generation')
  await page.getByRole('link', { name: 'Request Free Review', exact: true }).first().click()
  await page.waitForTimeout(600)
  expect(tracked.events.length).toBe(eventCount)
  expect(tracked.google.length).toBe(googleCount)
  expect(
    (await page.context().cookies()).filter((cookie) =>
      /^_ga|^gh_visitor_signal$/.test(cookie.name)
    )
  ).toEqual([])
})

for (const mode of ['GPC', 'DNT']) {
  test(`${mode} keeps optional tracking off even when a previous cookie allowed it`, async ({
    page,
  }) => {
    const tracked = await intercept(page)
    await page.addInitScript(
      (mode) =>
        Object.defineProperty(navigator, mode === 'GPC' ? 'globalPrivacyControl' : 'doNotTrack', {
          configurable: true,
          value: mode === 'GPC' ? true : '1',
        }),
      mode
    )
    await page.goto('/')
    await expect(
      banner(page).getByRole('button', { name: 'Accept All', exact: true })
    ).toBeDisabled()
    await banner(page).getByRole('button', { name: 'Customize Preferences' }).click()
    await expect(page.getByRole('checkbox', { name: /^Analytics/ })).toBeDisabled()
    await page.getByRole('button', { name: 'Save Preferences' }).click()
    await page.context().addCookies([
      {
        name: 'gh_consent',
        value: encodeURIComponent(
          JSON.stringify({
            version: 1,
            necessary: true,
            analytics: true,
            marketing: true,
            updatedAt: Date.now(),
          })
        ),
        url: new URL(page.url()).origin,
        secure: true,
        sameSite: 'Lax',
      },
    ])
    await page.reload()
    const modal = await settings(page)
    await expect(modal.getByRole('checkbox', { name: /^Analytics/ })).toBeDisabled()
    await modal.getByRole('button', { name: 'Close cookie preferences' }).click()
    expect(await profile(page)).toBeNull()
    expect(tracked.events).toEqual([])
    expect(tracked.google).toEqual([])
  })
}

test('completed checklist recommends the paid audit, without storing answers or inventing qualification', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const tracked = await intercept(page)
  await page.goto('/resources/linkedin-website-funnel-checklist')
  await acceptAnalytics(page)
  for (const answer of await page.getByRole('button', { name: 'Yes', exact: true }).all())
    await answer.click()
  const suggestion = page.getByRole('complementary', { name: 'Suggested next step' })
  await expect(suggestion.getByRole('link', { name: 'Request the $300 Audit' })).toHaveAttribute(
    'href',
    '/free-audit?intent=audit#request-audit'
  )
  expect((await profile(page)).engagementMetrics.checklistCompleted).toBeTruthy()
  expect(tracked.events.filter((event) => event.eventName === 'checklist_completed')).toHaveLength(
    1
  )
  expect(tracked.events.some((event) => event.eventName === 'qualified_lead')).toBeFalsy()
  expect((await profile(page)).answers).toBeUndefined()
  await page.goto('/free-audit')
  await expect(page.getByRole('radio', { name: /Conversion Audit/ })).toBeChecked()
  await page.getByRole('radio', { name: /Free Funnel Review/ }).check()
  await page.getByLabel('Full Name', { exact: true }).fill('Private Name')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Request a Free Funnel Review')
  expect(JSON.stringify(await profile(page))).not.toContain('Private Name')
  await expect(page.getByRole('complementary', { name: 'Suggested next step' })).toHaveCount(0)
})

test('explicit development, audit and sprint queries win and retain the clean canonical', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await intercept(page)
  for (const [intent, heading] of [
    ['dev', 'Send a Next.js project brief'],
    ['audit', 'Request a $300 Conversion Audit'],
    ['sprint', 'Plan Your Conversion Sprint'],
  ]) {
    await page.goto(`/free-audit?intent=${intent}`)
    if (await banner(page).count())
      await banner(page).getByRole('button', { name: 'Essential Only', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://ghufranhasan.com/free-audit'
    )
    if (intent === 'dev') {
      await expect(page.getByLabel('LinkedIn Profile URL', { exact: true })).toHaveCount(0)
      await expect(page.locator('#mvp-brief textarea')).toHaveCount(5)
      await page.getByRole('radio', { name: /Conversion Audit/ }).check()
      await expect(page.getByLabel('LinkedIn Profile URL', { exact: true })).toBeVisible()
    }
  }
})

for (const width of [360, 390, 412, 1440]) {
  test(`banner and preference dialog fit and remain keyboard accessible at ${width}px`, async ({
    page,
  }, info) => {
    test.setTimeout(120_000)
    await intercept(page)
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    await expect(banner(page)).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const box = (await banner(page).boundingBox())!
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(width)
    await page.screenshot({ path: info.outputPath(`consent-${width}.png`) })
    const trigger = banner(page).getByRole('button', { name: 'Customize Preferences' })
    await trigger.click()
    const modal = page.getByRole('dialog', { name: 'Cookie preferences' })
    await expect(modal).toBeVisible()
    expect((await modal.boundingBox())!.width).toBeLessThanOrEqual(width)
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(
      result.violations.map((item) => ({
        id: item.id,
        targets: item.nodes.map((node) => node.target),
      }))
    ).toEqual([])
    await page.keyboard.press('Escape')
    await expect(modal).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })
}

test('owner dashboard does not mount public consent, activity tracking or adaptive prompts', async ({
  page,
}) => {
  const tracked = await intercept(page)
  await page.goto('/dashboard')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dashboard Access')
  await expect(banner(page)).toHaveCount(0)
  await expect(page.locator('.site-adaptive-prompt')).toHaveCount(0)
  expect(tracked.events).toEqual([])
  expect(tracked.google).toEqual([])
})

test('form_start is once per form and generate_lead requires a successful saved application', async ({
  page,
}) => {
  test.setTimeout(180_000)
  const tracked = await intercept(page)
  await page.goto('/free-audit?intent=audit')
  await acceptAnalytics(page)
  await page.getByLabel('Full Name', { exact: true }).fill('Private QA Name')
  await page.getByLabel('Email Address', { exact: true }).fill('private@example.test')
  await page.getByLabel('LinkedIn Profile URL', { exact: true }).fill('https://linkedin.com/in/qa')
  await page.getByLabel('Core service', { exact: true }).fill('Private service detail')
  await page.getByLabel('What have you already tried?', { exact: true }).fill('Private form answer')
  for (const field of await page.getByRole('combobox').all()) {
    await field.click()
    await field.press('Home')
    await field.press('Enter')
  }
  expect(tracked.events.filter((event) => event.eventName === 'form_start')).toHaveLength(1)
  const button = page.getByRole('button', { name: 'Request My Conversion Audit', exact: true })
  await page.route('**/api/audit-requests', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: '{"error":"QA save unavailable"}',
    })
  )
  await button.click()
  await expect(page.locator('form [role="alert"]')).toContainText('QA save unavailable')
  expect(tracked.events.some((event) => event.eventName === 'generate_lead')).toBeFalsy()
  await page.unroute('**/api/audit-requests')
  await page.route('**/api/audit-requests', async (route) => {
    const input = route.request().postDataJSON()
    expect(input.signals.intentScores).toBeDefined()
    expect(input.signals.attribution).toBeUndefined()
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: '{"id":"qa-only","message":"Saved"}',
    })
  })
  await button.click()
  await expect(page).toHaveURL(/\/thank-you\?intent=audit$/, { timeout: 20_000 })
  await expect
    .poll(() => tracked.events.filter((event) => event.eventName === 'generate_lead').length)
    .toBe(1)
  expect(JSON.stringify(tracked.events)).not.toMatch(
    /Private QA|private@example|Private form|Private service/
  )
  expect(JSON.stringify(await profile(page))).not.toMatch(
    /Private QA|private@example|Private form|Private service/
  )
})

test('withdrawal is broadcast to another open tab', async ({ page, context }) => {
  test.setTimeout(120_000)
  await intercept(page)
  await page.goto('/')
  await acceptAnalytics(page)
  const second = await context.newPage()
  const tracked = await intercept(second)
  await second.goto('/nextjs-developer')
  await expect.poll(() => profile(second)).not.toBeNull()
  const modal = await settings(page)
  await modal.getByRole('button', { name: 'Essential Only', exact: true }).click()
  await expect.poll(() => profile(second)).toBeNull()
  const count = tracked.events.length
  await second.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await second.waitForTimeout(500)
  expect(tracked.events.length).toBe(count)
  await second.close()
})

test('the consent banner does not cover navigation on a short mobile viewport', async ({
  page,
}) => {
  await intercept(page)
  await page.setViewportSize({ width: 360, height: 540 })
  await page.goto('/')
  await expect(banner(page)).toBeVisible()
  await page.getByRole('button', { name: 'Open navigation menu' }).click()
  await expect(banner(page)).toBeHidden()
  const community = page
    .locator('#mobile-navigation')
    .getByRole('link', { name: 'Community', exact: true })
  await community.click()
  await expect(page).toHaveURL(/#skool-community$/)
  await expect(banner(page)).toBeVisible()
  expect(await profile(page)).toBeNull()
})

test('a honeypot-style receipt without a saved ID is never counted as a generated lead', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const tracked = await intercept(page)
  await page.goto('/free-audit?intent=audit')
  await acceptAnalytics(page)
  await page.getByLabel('Full Name', { exact: true }).fill('QA Bot Trap')
  await page.getByLabel('Email Address', { exact: true }).fill('qa@example.test')
  await page.getByLabel('LinkedIn Profile URL', { exact: true }).fill('https://linkedin.com/in/qa')
  await page.getByLabel('Core service', { exact: true }).fill('Test consultancy')
  await page.getByLabel('What have you already tried?', { exact: true }).fill('Test-only answer')
  for (const field of await page.getByRole('combobox').all()) {
    await field.click()
    await field.press('Home')
    await field.press('Enter')
  }
  await page.route('**/api/audit-requests', (route) =>
    route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: '{"message":"Request received"}',
    })
  )
  await page.getByRole('button', { name: 'Request My Conversion Audit', exact: true }).click()
  await expect(page).toHaveURL(/\/thank-you\?intent=audit$/, { timeout: 20_000 })
  expect(tracked.events.some((event) => event.eventName === 'generate_lead')).toBeFalsy()
})
