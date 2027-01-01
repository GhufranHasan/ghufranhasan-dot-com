import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/site-events', (route) =>
    route.fulfill({ status: 201, contentType: 'application/json', body: '{"accepted":true}' })
  )
  await page.route(/https:\/\/.*(googletagmanager|google-analytics)\.com\//, (route) =>
    route.abort()
  )
})

test('new service and identity pages render their headings without JavaScript', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(150_000)
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
  const page = await context.newPage()
  await page.route('**/*', (route) =>
    ['image', 'font', 'script'].includes(route.request().resourceType())
      ? route.abort()
      : route.continue()
  )
  for (const route of ['/nextjs-developer', '/linkedin-lead-generation', '/about', '/privacy']) {
    expect((await page.goto(route, { waitUntil: 'domcontentloaded' }))?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://ghufranhasan.com${route}`
    )
    expect((await page.title()).split('Ghufran Hasan')).toHaveLength(2)
  }
  await page.goto('/free-audit?intent=audit', { waitUntil: 'domcontentloaded' })
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Request a $300 Starter Audit'
  )
  await expect(page.locator('[data-mode=audit]')).toHaveAttribute('aria-current','page')
  await context.close()
})

test('navigation exposes the real routes and hero audience is stable', async ({ page }) => {
  await page.goto('/')
  const nav = page.locator('.site-navigation')
  await expect(nav.getByRole('button', { name: 'Open navigation menu' })).toHaveCount(0)
  await nav.locator('summary').filter({ hasText: 'Services' }).click()
  for (const [name, href] of [
    ['Custom Development', '/nextjs-developer'],
    ['LinkedIn Services', '/linkedin-lead-generation'],
    ['Skool Growth', '/#skool-community'],
    ['About', '/about'],
    ['Process', '/process'],
    ['Contact', '/contact'],
    ['Pricing', '/pricing'],
  ]) {
    await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute('href', href)
  }
  await nav.locator('summary').filter({ hasText: 'Work' }).click()
  await expect(nav.getByRole('link', { name: 'Case studies' })).toHaveAttribute('href', '/work')
  await expect(page.locator('#home')).toContainText('For founders and community builders')
  await expect(page.locator('#home h1')).toHaveText(
    'Turn LinkedIn attention into qualified enquiries.'
  )
  await expect(page.locator('#home a[href="/#audit-examples"]')).toBeVisible()
  await expect(page.locator('main a[href="/work"]')).toBeVisible()
  await expect(page.locator('main a[href="/proof"]').first()).toBeVisible()
  await expect(page.locator('main a[href="/pricing"]').first()).toBeVisible()
  await expect(page.locator('#home h1[aria-live]')).toHaveCount(0)
  await expect(page.locator('#visitor-path [aria-roledescription=carousel] [aria-live]')).toHaveCount(1)
  await expect(page.locator('meta[name="geo.region"]')).toHaveAttribute('content', 'PK')
  await expect(page.locator('meta[name="geo.placename"]')).toHaveAttribute('content', 'Islamabad')
})

test('paid CTAs preselect the offer, keep a clean canonical and allow manual switching', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.goto('/pricing')
  await expect(page.locator('#audit')).toContainText('$300')
  await expect(page.getByRole('table', { name: 'Conversion offer comparison' })).toHaveCount(1)
  await expect(
    page.getByRole('link', { name: 'Request the $300 audit', exact: true })
  ).toHaveAttribute('href', '/free-audit?intent=audit#request-audit')
  await page.getByRole('link', { name: 'Plan my sprint', exact: true }).click()
  await expect(page).toHaveURL(/\/free-audit\?intent=sprint$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Plan your Conversion Sprint')
  await expect(page.locator('[data-mode=sprint]')).toHaveAttribute('aria-current','page')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://ghufranhasan.com/free-audit'
  )
  await page.locator('[data-mode=review]').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Request your free review')
  await expect(
    page.getByRole('button', { name: 'Request my free review', exact: true })
  ).toBeVisible()
})

test('profile-only paid audit preserves answers on error and confirms the actual selected service', async ({
  page,
}) => {
  test.setTimeout(180_000)
  await page.goto('/free-audit?intent=audit')
  await page.getByLabel('Full Name', { exact: true }).fill('Browser QA')
  await page.getByLabel('Email Address', { exact: true }).fill('qa@example.test')
  await page
    .getByLabel('LinkedIn Profile URL', { exact: true })
    .fill('https://linkedin.com/in/test')
  await expect(page.getByLabel('Website URL', { exact: true })).not.toHaveAttribute('required')
  await page.getByLabel('Core service', { exact: true }).fill('B2B consultancy')
  await page
    .getByLabel('What have you already tried?', { exact: true })
    .fill('Reviewed the headline.')
  for (const field of await page.getByRole('combobox').all()) {
    await field.click()
    await field.press('Home')
    await field.press('Enter')
  }
  const submit = page.getByRole('button', { name: 'Request my Starter Audit', exact: true })
  await page.route('**/api/audit-requests', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: '{"error":"Please try again shortly."}',
    })
  )
  await submit.click()
  await expect(page.locator('form [role="alert"]')).toContainText('Please try again')
  await expect(page.getByLabel('Full Name', { exact: true })).toHaveValue('Browser QA')
  await expect(page).toHaveURL(/\/free-audit\?intent=audit$/)
  await page.unroute('**/api/audit-requests')
  await page.route('**/api/audit-requests', async (route) => {
    const body = route.request().postDataJSON()
    expect(body.engagementIntent).toBe('Conversion Audit')
    expect(body.websiteUrl).toBe('')
    expect(body.implementationBudget).toBe('$300-$1,000')
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: '{"id":"test-only","message":"Saved"}',
    })
  })
  const saved = page.waitForResponse(
    (response) => response.url().endsWith('/api/audit-requests') && response.status() === 201
  )
  await submit.click()
  await saved
  await expect(page).toHaveURL(/\/thank-you\?intent=audit$/, { timeout: 15_000 })
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Starter Audit')
  await expect(page.locator('main')).toContainText('not a payment receipt')
  await expect(
    page.getByRole('link', { name: 'Book a Free Clarity Call', exact: true })
  ).toBeVisible()
})

test('checklist has no verdict until all ten answers and resets without a negative default', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.goto('/resources/linkedin-website-funnel-checklist')
  const status = page.locator('#checklist [aria-live="polite"]')
  await expect(status).toContainText('Answer all 10 questions')
  await expect(status).not.toContainText('Unclear funnel')
  await expect(page.getByRole('progressbar', { name: 'Checklist completion' })).toHaveAttribute(
    'value',
    '0'
  )
  const answers = page.getByRole('button', { name: 'Yes', exact: true })
  for (const answer of (await answers.all()).slice(0, 9)) await answer.click()
  await expect(status).toContainText('Answer all 10 questions')
  await answers.last().click()
  await expect(status).toContainText('Mostly aligned')
  await page.getByRole('button', { name: 'Reset checklist' }).click()
  await expect(status).toContainText('Answer all 10 questions')
  await expect(page.locator('main a[href*="calendly.com"]')).toHaveCount(0)
  await expect(
    page.locator('main').getByRole('link', { name: 'Get my free review', exact: true }).last()
  ).toHaveAttribute('href', '/free-audit')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.site-navigation')).toBeHidden()
  await expect(page.locator('.site-footer')).toBeHidden()
})

test('hubs have distinct collections and retained guides lead to matching services', async ({
  page,
  request,
}) => {
  test.setTimeout(150_000)
  for (const [route, hrefs] of [
    [
      '/blog',
      ['/linkedin-profile-optimization', '/website-conversion-strategy', '/cta-funnel-clarity'],
    ],
    [
      '/resources',
      [
        '/resources/linkedin-website-funnel-checklist',
        '/linkedin-website-examples',
        '/nextjs-developer#mvp-brief',
      ],
    ],
  ] as const) {
    await page.goto(route)
    const cards = page.locator('main article article')
    expect(
      await cards
        .locator('a')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href')))
    ).toEqual([...hrefs])
    await expect(cards.locator('img[loading="eager"]')).toHaveCount(0)
    if (route === '/blog') await expect(cards.locator('time[datetime="2026-10-28"]')).toHaveCount(3)
  }
  for (const [route, href] of [
    ['/linkedin-profile-optimization', '/linkedin-lead-generation#profile'],
    ['/website-conversion-strategy', '/linkedin-website-funnel'],
    ['/cta-funnel-clarity', '/pricing#audit'],
    ['/linkedin-website-examples', '/linkedin-website-funnel'],
  ]) {
    const html = await (await request.get(route)).text()
    const links = await page.evaluate(
      (html) =>
        [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('main a')].map(
          (link) => link.getAttribute('href')
        ),
      html
    )
    expect(links, route).toContain(href)
    expect(links, route).toContain('/about')
  }
})

test('legacy routes and host redirect preserve query strings without capturing previews', async ({
  request,
  baseURL,
}) => {
  for (const host of ['www.ghufranhasan.com', 'ghufranhasan-dot-com.vercel.app']) {
    const response = await request.get('/pricing?ref=test&tag=one&tag=two', {
      headers: { Host: host },
      maxRedirects: 0,
    })
    expect(response.status()).toBe(308)
    expect(response.headers().location).toBe(
      'https://ghufranhasan.com/pricing?ref=test&tag=one&tag=two'
    )
  }
  const preview = await request.get('/pricing', {
    headers: { Host: 'ghufranhasan-dot-com-git-version-sixteen-test.vercel.app' },
    maxRedirects: 0,
  })
  expect(preview.status()).toBe(200)
  const legacy = await request.get('/case-studies?ref=test', { maxRedirects: 0 })
  expect(legacy.status()).toBe(308)
  expect(new URL(legacy.headers().location, baseURL).pathname).toBe('/work')
  expect(new URL(legacy.headers().location, baseURL).search).toBe('?ref=test')
})

test('crawler files contain only current public destinations and preserve research editions', async ({
  page,
  request,
}) => {
  test.setTimeout(150_000)
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Disallow: /api/')
  expect(robots).toContain('Disallow: /dashboard/')
  expect(robots).toContain('User-Agent: *')
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const urls = await page.evaluate(
    (xml) =>
      [...new DOMParser().parseFromString(xml, 'application/xml').documentElement.children].map(
        (node) => ({
          url: [...node.children].find((child) => child.localName === 'loc')?.textContent,
          modified: [...node.children].find((child) => child.localName === 'lastmod')?.textContent,
        })
      ),
    sitemap
  )
  expect(
    urls.find((entry) => entry.url?.endsWith('/linkedin-profile-optimization'))?.modified
  ).toContain('2026-10-28')
  expect(
    urls.find((entry) => entry.url?.endsWith('/linkedin-website-examples'))?.modified
  ).toContain('2027-01-02')
  expect(urls.some((entry) => entry.url?.includes('/case-studies'))).toBeFalsy()
  const llms = await (await request.get('/llms.txt')).text()
  const destinations = [
    ...new Set([...llms.matchAll(/https:\/\/ghufranhasan\.com[^\s)]+/g)].map(([url]) => url)),
  ]
  for (const destination of destinations) {
    const url = new URL(destination)
    const response = await request.get(url.pathname, { maxRedirects: 0 })
    expect(response.status(), destination).toBe(200)
    if (url.hash) expect(await response.text()).toContain(`id="${url.hash.slice(1)}"`)
  }
})

test('entity graph and developer schema match the visible person, service and breadcrumbs', async ({
  page,
}) => {
  await page.goto('/')
  const nodes = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.flatMap((script) => {
      const data = JSON.parse(script.textContent || '{}')
      return Array.isArray(data) ? data : (data['@graph'] ?? [data])
    })
  )
  expect(nodes.filter((node) => node['@id'] === 'https://ghufranhasan.com/#person')).toHaveLength(1)
  expect(nodes.find((node) => node['@type'] === 'WebSite').publisher['@id']).toBe(
    'https://ghufranhasan.com/#person'
  )
  expect(JSON.stringify(nodes)).not.toContain('ProfessionalService')
  await page.goto('/nextjs-developer')
  const data = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) => scripts.map((script) => JSON.parse(script.textContent || '{}')))
  const service = data.find((node) => node['@type'] === 'Service')
  expect(service.areaServed.map((country: { name: string }) => country.name)).toEqual([
    'United States',
    'United Kingdom',
    'Germany',
    'Pakistan',
  ])
  expect(service.offers).toBeUndefined()
  const breadcrumbs = data.find((node) => node['@type'] === 'BreadcrumbList')
  expect(breadcrumbs.itemListElement.map((item: { name: string }) => item.name)).toEqual([
    'Home',
    'Services',
    'Custom Development',
  ])
})

for (const width of [360, 390, 412, 820, 1440]) {
  test(`new buyer paths and pricing comparison fit at ${width}px`, async ({ page }, testInfo) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width, height: 900 })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const route of [
      '/nextjs-developer',
      '/linkedin-lead-generation',
      '/pricing',
      '/free-audit?intent=sprint',
      '/about',
    ]) {
      errors.length = 0
      await page.goto(route)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        route
      ).toBeLessThanOrEqual(width)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const art = page.locator('[data-resource-header-art]')
      if (await art.count()) {
        await expect
          .poll(() =>
            art.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)
          )
          .toBeTruthy()
        const bounds = await art.boundingBox()
        expect(bounds!.x).toBeGreaterThanOrEqual(0)
        expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width + 1)
      }
      if (route === '/pricing') {
        const table = page.getByRole('table', { name: 'Conversion offer comparison' })
        await table.scrollIntoViewIfNeeded()
        expect(
          await table.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)
        ).toBeTruthy()
        await page.screenshot({ path: testInfo.outputPath(`pricing-${width}.png`) })
      }
      if (route.startsWith('/free-audit') && width <= 412) {
        for (const name of ['What do you want more of?', 'Budget for the requested work']) {
          const field = page.getByRole('combobox', { name })
          await field.scrollIntoViewIfNeeded()
          await field.click()
          const menu = page.getByRole('listbox')
          await expect(menu).toBeVisible()
          const bounds = await menu.boundingBox()
          expect(bounds!.y).toBeGreaterThanOrEqual(0)
          expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(901)
          await field.press('End')
          await field.press('Enter')
          await expect(menu).toHaveCount(0)
        }
      }
      expect(errors, route).toEqual([])
    }
    await page.goto('/nextjs-developer')
    await page.screenshot({ path: testInfo.outputPath(`development-${width}.png`) })
  })
}

test('MVP brief copying never writes answers to the backend or analytics', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          ;(window as Window & { copiedBrief?: string }).copiedBrief = text
        },
      },
    })
  })
  const unexpectedRequests: string[] = []
  page.on('request', (request) => {
    if (request.method() === 'POST' && !request.url().includes('/api/site-events'))
      unexpectedRequests.push(request.url())
  })
  await page.goto('/nextjs-developer#mvp-brief')
  await expect(page.locator('.site-sticky-cta')).toHaveCount(0)
  const copy = page.getByRole('button', { name: 'Copy project brief', exact: true })
  await expect(copy).toBeDisabled()
  for (const [index, field] of (await page.locator('#mvp-brief textarea').all()).entries())
    await field.fill(`Brief answer ${index + 1}`)
  await copy.click()
  expect(
    await page.evaluate(() => (window as Window & { copiedBrief?: string }).copiedBrief)
  ).toContain('5. Which features can wait?')
  expect(unexpectedRequests).toEqual([])
})

test('new service pages and comparison pass accessibility checks', async ({ page }) => {
  test.setTimeout(180_000)
  for (const route of [
    '/nextjs-developer',
    '/linkedin-lead-generation',
    '/pricing',
    '/free-audit?intent=audit',
    '/about',
  ]) {
    await page.goto(route)
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(
      result.violations.map((violation) => ({
        id: violation.id,
        targets: violation.nodes.map((node) => node.target),
      })),
      route
    ).toEqual([])
  }
})

test('mobile homepage does not prefetch the MVP client and records a bounded performance snapshot', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const requested = new Set<string>()
  page.on('request', (request) => {
    if (request.resourceType() === 'script') requested.add(new URL(request.url()).pathname)
  })
  await page.addInitScript(() => {
    const state = { cls: 0, longTasks: 0 }
    ;(window as Window & { auditVitals?: typeof state }).auditVitals = state
    new PerformanceObserver((list) => {
      state.longTasks += list.getEntries().length
    }).observe({ type: 'longtask', buffered: true })
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        if (!(entry as PerformanceEntry & { hadRecentInput: boolean }).hadRecentInput)
          state.cls += (entry as PerformanceEntry & { value: number }).value
    }).observe({ type: 'layout-shift', buffered: true })
  })
  await page.goto('/')
  await expect(page.locator('#home h1')).toBeVisible()
  await page.waitForTimeout(2000)
  const chunks = readdirSync('.next/static/chunks', { recursive: true, encoding: 'utf8' }).filter(
    (file) =>
      file.endsWith('.js') &&
      readFileSync(path.join('.next/static/chunks', file), 'utf8').includes('Who uses the product?')
  )
  expect(chunks.length).toBeGreaterThan(0)
  for (const file of chunks)
    expect(
      [...requested].some((url) => url.endsWith(`/${file.split(path.sep).join('/')}`))
    ).toBeFalsy()
  const snapshot = await page.evaluate(() => ({
    ...(window as Window & { auditVitals?: object }).auditVitals,
    documentHeight: document.documentElement.scrollHeight,
    overflow: document.documentElement.scrollWidth - innerWidth,
    scripts: performance
      .getEntriesByType('resource')
      .filter((entry) => (entry as PerformanceResourceTiming).initiatorType === 'script')
      .map((entry) => ({ bytes: (entry as PerformanceResourceTiming).encodedBodySize })),
  }))
  expect(snapshot.overflow).toBe(0)
  const performanceFile = testInfo.outputPath('mobile-performance.json')
  writeFileSync(performanceFile, JSON.stringify(snapshot, null, 2))
  await testInfo.attach('mobile-performance.json', {
    path: performanceFile,
    contentType: 'application/json',
  })
})
