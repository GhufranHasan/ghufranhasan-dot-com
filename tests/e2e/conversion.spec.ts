import { expect, test, type Locator, type Page } from '@playwright/test'

const banner = (page: Page) => page.locator('#cookie-choices')
const switcher = (page: Page) => page.getByRole('navigation', { name: 'Request type' })
const submit = (page: Page) => page.getByRole('button', { name: 'Request my free review', exact: true })

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/site-events', (route) => route.fulfill({ json: {} }))
  await page.route(
    /https:\/\/.*(googletagmanager|google-analytics|doubleclick)\.(com|net)\//,
    (route) => route.abort()
  )
})

test('skip links bypass navigation and reverse with Shift+Tab', async ({ page }) => {
  await page.goto('/')
  const main = page.getByRole('link', { name: 'Skip to main content' })
  const review = page.getByRole('link', { name: 'Skip to free review' })
  await page.keyboard.press('Tab')
  await expect(main).toBeFocused()
  await expect(main).toHaveCSS('position', 'fixed')
  await page.keyboard.press('Tab')
  await expect(review).toBeFocused()
  await expect(review).toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Shift+Tab')
  await expect(main).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('[data-hero=free]')).toBeFocused()
})

test('free review shortcut focuses the heading before the email field', async ({ page }) => {
  await page.goto('/pricing')
  const review = page.getByRole('link', { name: 'Skip to free review' })
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(review).toBeFocused()
  await page.keyboard.press('Enter')
  const heading = page.getByRole('heading', { name: 'Request your free review' })
  await expect(heading).toBeFocused({ timeout: 45_000 })
  await expect(heading).toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Email address', { exact: true })).toBeFocused()
})

test('mobile review actions are first and Escape restores both levels of focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const toggle = page.locator('[aria-controls="mobile-navigation"]')
  await toggle.press('Enter')
  const menu = page.locator('#mobile-navigation')
  await expect(menu.locator('details[open]')).toHaveCount(0)
  for (const name of ['Free review', 'Sample review']) {
    await page.keyboard.press('Tab')
    const action = menu.getByRole('link', { name, exact: true })
    await expect(action).toBeFocused()
    await expect(action).toBeInViewport({ ratio: 1 })
  }
  for (const name of ['Services', 'Work', 'Resources']) {
    const trigger = menu.locator('summary').filter({ hasText: name })
    await trigger.press('Enter')
    await page.keyboard.press('Tab')
    await expect(menu.locator('details[open] a').first()).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    await expect(menu.locator('details[open]')).toHaveCount(0)
  }
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
})

async function checkHits(control: Locator, scroll = false) {
  await expect(control).toBeVisible()
  if (scroll)
    await control.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const hits = await control.evaluate((node) => {
    const { x, y, width, height } = node.getBoundingClientRect()
    return [
      [0.5, 0.5],
      [0.1, 0.5],
      [0.9, 0.5],
      [0.5, 0.16],
      [0.5, 0.84],
    ].filter(([a, b]) => node.contains(document.elementFromPoint(x + a * width, y + b * height)))
      .length
  })
  expect(hits, await control.innerText()).toBe(5)
  return hits
}

for (const [width, height] of [
  [360, 800],
  [390, 844],
  [430, 932],
  [1440, 900],
]) {
  test(`conversion reachability ${width}x${height}`, async ({ page }, info) => {
    const unexpected: string[] = []
    page.on('pageerror', (e) => unexpected.push(e.message))
    page.on('request', (request) => {
      if (/site-events|googletagmanager|google-analytics|doubleclick/.test(request.url()))
        unexpected.push(request.url())
    })
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(banner(page)).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText(
      'Turn LinkedIn attention into qualified enquiries.'
    )
    const home = page.locator('#home')
    await expect(home).toContainText('For founders and community builders')
    await expect(home).toContainText(
      'I build conversion-focused websites that guide LinkedIn visitors toward project enquiries and community memberships.'
    )
    await expect(home).toContainText(
      'One practical fix by email. No call required. No website needed.'
    )
    const primary = home.getByRole('link', { name: 'Get my free review' })
    const secondary = home.getByRole('link', { name: 'See a sample review' })
    await page.evaluate(() => document.fonts.ready)
    await expect(primary).toBeInViewport({ ratio: 1 })
    await expect(secondary).toBeInViewport({ ratio: 1 })
    const heroHits = (await checkHits(primary)) + (await checkHits(secondary))
    await page.screenshot({ path: info.outputPath('home.png') })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    let choices = 0
    for (const name of ['Reject', 'Accept', 'Customize']) {
      const button = banner(page).getByRole('button', { name, exact: true })
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      await expect(button).toBeInViewport({ ratio: 1 })
      choices += await checkHits(button)
    }
    expect(await page.evaluate(() => scrollY)).toBe(0)
    expect(unexpected).toEqual([])
    await banner(page).getByRole('button', { name: 'Reject' }).click()
    await expect(banner(page)).toHaveCount(0)
    await page.evaluate(() => scrollTo(0, 0))
    await checkHits(primary)
    await checkHits(secondary)
    expect(unexpected).toEqual([])
    await page.context().clearCookies()
    await page.goto('/free-audit')
    await expect(banner(page)).toHaveCount(1)
    await expect(page.locator('input[required]')).toHaveCount(2)
    await expect(page.locator('[aria-required=true], [type=radio], [role=combobox]')).toHaveCount(0)
    await expect(page.locator('main form')).toHaveCount(1)
    const top = Math.round((await submit(page).boundingBox())!.y)
    expect(top).toBeLessThan(600)
    expect((await banner(page).boundingBox())!.y).toBeGreaterThan(top + 44)
    await checkHits(submit(page))
    await page.screenshot({ path: info.outputPath('free.png') })
    console.log(
      `${width}x${height}: hero ${heroHits}/10, consent ${choices}/15, submit top ${top}px; required 2+0`
    )
    for (const path of ['/pricing', '/work']) {
      await page.goto(path)
      await expect(banner(page)).toHaveCount(1)
      await expect(page.locator('main h1')).toHaveCount(1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      const cta = page.locator(path === '/pricing' ? '[data-choice=audit]' : '[data-work-review]')
      expect((await banner(page).boundingBox())!.y).toBeLessThan((await cta.boundingBox())!.y)
      if (path === '/pricing') {
        await page.evaluate(() => document.fonts.ready)
        const plans = page.locator('[data-choice]')
        await expect(plans).toHaveCount(3)
        for (const control of await banner(page).getByRole('button').all()) {
          await expect(control).toBeInViewport({ ratio: 1 })
          await checkHits(control)
        }
        for (const button of (await plans.all()).slice(0, width >= 1024 ? 3 : 1)) {
          await expect(button).toBeInViewport({ ratio: 1 })
          await checkHits(button)
        }
        expect(await page.evaluate(() => scrollY)).toBe(0)
        const firstTop = Math.round((await plans.first().boundingBox())!.y)
        if (width === 1440) expect(firstTop).toBeLessThanOrEqual(840)
        if (width === 390) expect(firstTop).toBeLessThanOrEqual(780)
        await expect(page.locator('#audit')).toContainText('$300')
        await expect(page.locator('#sprint')).toContainText('From $1,200')
        await page.screenshot({ path: info.outputPath('pricing-before-choice.png') })
        console.log(`${width}x${height}: first pricing action starts at ${firstTop}px before consent`)
      }
      await checkHits(cta, true)
    }
    expect(unexpected).toEqual([])
  })
}

test('sample, work, pricing, locked paid intents, history and ambiguous links', async ({
  page,
}) => {
  test.setTimeout(180_000)
  const route = expect.configure({ timeout: 25_000 })
  await page.goto('/')
  await page.locator('[data-hero=sample]').click()
  await expect(page).toHaveURL(/\/#audit-examples$/)
  const example = page.locator('#audit-examples')
  await expect(example).toContainText('Fictional agency')
  await expect(example).toContainText('Neither version was run with live traffic.')
  await example.getByRole('button', { name: 'What would I measure?' }).click()
  await expect(example.getByText(/no measured conversion result/)).toBeVisible()
  await example.locator('[data-example-link]').click()
  await route(page).toHaveURL(/\/free-audit$/)
  await route(submit(page)).toBeVisible()
  await page.goto('/work')
  await expect(page.locator('main')).toContainText('No client project')
  await expect(page.locator('main a[href="/contact#development"]')).toHaveCount(1)
  await page.locator('[data-work-review]').click()
  await route(page).toHaveURL(/\/free-audit$/)
  await route(submit(page)).toBeVisible()
  await page.goto('/pricing')
  await page.locator('[data-choice=audit]').click()
  await route(page).toHaveURL(/intent=audit#request-audit$/)
  await route(page.locator('h1')).toHaveText('Request a $300 Starter Audit')
  await expect(page.locator('#gx-free,[type=radio]')).toHaveCount(0)
  await page.getByLabel('Full Name').fill('Test only')
  await switcher(page).locator('[data-mode=sprint]').click()
  await route(page).toHaveURL(/intent=sprint$/)
  await route(page.locator('h1')).toHaveText('Plan your Conversion Sprint')
  await expect(page.getByLabel('Full Name')).toHaveValue('')
  await expect(page.getByRole('combobox')).toHaveCount(9)
  await switcher(page).locator('[data-mode=review]').click()
  await route(page).toHaveURL(/\/free-audit$/)
  await route(submit(page)).toBeVisible()
  await page.goBack()
  await route(page).toHaveURL(/intent=sprint$/)
  await route(page.locator('h1')).toHaveText('Plan your Conversion Sprint')
  await page.goForward()
  await route(page).toHaveURL(/\/free-audit$/)
  await route(submit(page)).toBeVisible()
  for (const path of ['?intent=free', '?intent=review', '#request-audit']) {
    await page.goto('/free-audit' + path)
    await expect(submit(page)).toBeVisible()
  }
  for (const intent of ['other', 'audit&intent=sprint', 'audit&intent=audit']) {
    await page.goto('/free-audit?intent=' + intent)
    await expect(page.locator('h1')).toHaveText('Choose your request')
    await expect(page.locator('main form')).toHaveCount(0)
    await expect(switcher(page).locator('[data-mode]')).toHaveCount(3)
  }
})

test('free form validates, keeps values, retries unchanged payload, rotates key and confirms only saved receipts', async ({
  page,
}) => {
  const keys: string[] = []
  const bodies: Record<string, string | null>[] = []
  await page.route('**/api/reviews/free', async (route) => {
    const request = route.request()
    keys.push(request.headers()['idempotency-key'])
    bodies.push(request.postDataJSON())
    await route.fulfill({
      status: keys.length === 1 ? 503 : 200,
      json: { status: keys.length === 3 ? 'saved' : 'error' },
    })
  })
  await page.goto('/free-audit')
  await submit(page).click()
  await expect(page.getByLabel('Email address')).toBeFocused()
  await page.getByLabel('Email address').fill('review@example.test')
  await page.getByLabel('LinkedIn profile URL').fill('https://linkedin.com/company/example')
  await submit(page).click()
  await expect(page.getByLabel('LinkedIn profile URL')).toBeFocused()
  await page.getByLabel('LinkedIn profile URL').fill('https://linkedin.com/in/example?drop=true')
  await submit(page).click()
  await expect(page.locator('form [role=alert]')).toContainText('couldn’t confirm')
  await expect(page.getByLabel('Email address')).toHaveValue('review@example.test')
  await submit(page).click()
  await expect.poll(() => keys.length).toBe(2)
  await expect(page.locator('form [role=alert]')).toContainText('couldn’t confirm')
  await page.getByLabel('Website URL').fill('https://example.test/offer')
  await submit(page).click()
  await expect(page.locator('main [role=status]')).toHaveText(
    'Request received. I’ll reply by email.'
  )
  expect(keys[0]).toBeTruthy()
  expect(keys[0]).toBe(keys[1])
  expect(keys[0]).not.toBe(keys[2])
  expect(bodies[0]).toEqual({
    engagementIntent: 'Free Funnel Review',
    email: 'review@example.test',
    linkedinUrl: 'https://linkedin.com/in/example',
    websiteUrl: null,
  })
  expect(bodies[2].websiteUrl).toBe('https://example.test/offer')
  expect(page.url()).not.toContain('example.test')
})

test('consent is inline, gated, persistent and reversible; unsaved edits are discarded', async ({
  page,
}) => {
  await page.goto('/')
  await banner(page).getByText('Customize').click()
  const analytics = page.getByRole('checkbox', { name: /^Analytics/ })
  const marketing = page.getByRole('checkbox', { name: /^Marketing/ })
  await expect(marketing).toBeDisabled()
  await analytics.check()
  await marketing.check()
  await analytics.uncheck()
  await expect(marketing).not.toBeChecked()
  expect((await page.context().cookies()).find((c) => c.name === 'gh_consent')).toBeUndefined()
  await analytics.check()
  await banner(page).getByText('Save choices').click()
  await page.reload()
  await page.getByRole('button', { name: 'Cookie settings' }).click()
  await expect(analytics).toBeChecked()
  await expect(marketing).not.toBeChecked()
  await banner(page).getByText('Reject').click()
  await expect.poll(() => page.evaluate(() => localStorage.getItem('gh_visitor_signal'))).toBeNull()
  await page.reload()
  await page.getByRole('button', { name: 'Cookie settings' }).click()
  await expect(analytics).not.toBeChecked()
  await banner(page).getByText('Accept', { exact: true }).click()
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('gh_visitor_signal')))
    .not.toBeNull()
})
