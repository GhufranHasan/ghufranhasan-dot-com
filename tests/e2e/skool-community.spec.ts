import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { communityFaqs } from '../../src/data/faqs'
import { SKOOL_COMMUNITY_URL, skoolAccess } from '../../src/data/community'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/site-events', (route) => route.fulfill({
    status: 201, contentType: 'application/json', body: '{"accepted":true}',
  }))
  await page.route(/https:\/\/.*(googletagmanager|google-analytics)\.com\//, (route) => route.abort())
})

test('community is a secondary path with real, crawlable links and unchanged primary actions', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  const hero = page.locator('#home')
  await expect(hero.locator('h1')).toContainText('Your LinkedIn gets attention.')
  await expect(hero.locator('h1')).toContainText('Your website should turn it into enquiries.')
  await expect(hero.getByRole('link', { name: 'Request Free Review', exact: true })).toHaveAttribute('href', '/free-audit')
  await expect(hero.getByRole('link', { name: 'See a Sample Audit' })).toHaveAttribute('href', '#audit-examples')
  await expect(hero.getByRole('link', { name: /Implementation clients also get Skool/ })).toHaveAttribute('href', '#skool-community')
  const branch = hero.getByRole('link', { name: /Optional nurture path/ })
  await expect(branch).toContainText('Website Bridge Page')
  await expect(branch).toContainText('Skool Community')
  await expect(branch).toHaveAttribute('href', '#skool-community')

  const community = page.locator('#skool-community')
  await expect(community).toHaveCount(1)
  await expect(community.locator('ul > li')).toHaveCount(4)
  expect(await community.evaluate((section) => section.previousElementSibling?.id)).toBe('packages')
  await expect(page.locator('footer').getByRole('link', { name: 'Skool Community', exact: true })).toHaveAttribute('href', SKOOL_COMMUNITY_URL)
  if (SKOOL_COMMUNITY_URL === '/#skool-community-link') {
    await expect(page.locator('#skool-community-link')).toHaveCount(1)
    await expect(community.getByRole('link', { name: 'Ask about community access' })).toHaveAttribute('href', /^mailto:ghufran@ghufranhasan.com\?subject=Skool/)
  }

  const navigation = page.locator('nav.site-navigation').getByRole('link', { name: 'Community', exact: true })
  await navigation.focus()
  await navigation.press('Enter')
  await expect(page).toHaveURL(/\/#skool-community$/)
  await expect(community.getByRole('heading', { level: 2 })).toBeInViewport({ timeout: 15_000 })

  const response = await request.get('/free-audit')
  expect(response.status()).toBe(200)
  expect(await response.text()).toContain('id="request-audit"')
})

test('homepage and detailed pricing agree on each package access level', async ({ page }) => {
  for (const path of ['/', '/pricing']) {
    await page.goto(path)
    const cards = page.locator('#packages article')
    await expect(cards).toHaveCount(4)
    for (const [index, access] of Object.values(skoolAccess).entries()) {
      await expect(cards.nth(index)).toContainText(access.label)
      await expect(cards.nth(index)).toContainText(access.description)
    }
    await expect(cards.nth(0)).toContainText('Free Funnel Review')
    await expect(cards.nth(0).getByRole('link', { name: 'Apply for free community access' })).toHaveAttribute('href', SKOOL_COMMUNITY_URL)
    await expect(cards.nth(1)).toContainText('$300')
    await expect(cards.nth(1)).toContainText('2-3 business days')
    await expect(cards.nth(2)).toContainText('Starts from $1,200')
    await expect(cards.nth(2)).toContainText('10 business days')
    await expect(cards.nth(2)).toContainText('one primary offer, one conversion page')
    await expect(cards.nth(3)).toContainText('Custom')
    await expect(page.locator('#skool-community')).toHaveCount(1)
    if (SKOOL_COMMUNITY_URL === '/#skool-community-link') {
      await cards.first().getByRole('link', { name: 'Apply for free community access' }).click()
      await expect(page).toHaveURL(/\/#skool-community-link$/)
      await expect(page.locator('#skool-access-title')).toBeInViewport()
    }
  }
})

test('all eight home FAQs work by keyboard and match structured data; full FAQ includes the new answers', async ({ page }) => {
  await page.goto('/')
  const buttons = page.locator('#faqs button[aria-controls]')
  await expect(buttons).toHaveCount(8)
  for (const faq of communityFaqs) {
    const button = page.locator('#faqs').getByRole('button', { name: new RegExp(faq.question.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) })
    await button.scrollIntoViewIfNeeded()
    await button.focus()
    await button.press('Enter')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    const answer = page.locator(`[id="${await button.getAttribute('aria-controls')}"]`)
    await expect(answer).toBeVisible()
    for (const block of faq.answer) {
      if (block.kind === 'paragraph') await expect(answer).toContainText(block.text)
    }
    await button.press('Enter')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  }
  const structuredFaqs = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) => scripts.flatMap((script) => {
    const data = JSON.parse(script.textContent || '{}')
    const nodes: { '@type'?: string; mainEntity?: { name: string }[] }[] = Array.isArray(data) ? data : data['@graph'] ?? [data]
    return nodes.filter((item) => item['@type'] === 'FAQPage').flatMap((item) => item.mainEntity ?? [])
  }))
  expect(structuredFaqs).toHaveLength(8)
  expect(structuredFaqs.map((faq) => faq.name)).toEqual(await buttons.evaluateAll((items) => items.map((item) => item.querySelector('span.block')?.textContent)))

  await page.goto('/faq')
  for (const faq of communityFaqs) await expect(page.getByRole('heading', { name: faq.question, exact: true })).toBeVisible()
})

for (const width of [360, 390, 412, 820, 1024, 1440]) {
  test(`community, packages, visitor path, and navigation fit at ${width}px`, async ({ page }, testInfo) => {
    test.setTimeout(120_000)
    await page.setViewportSize({ width, height: width < 640 ? 844 : 1000 })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/')
    if (width < 1024) {
      const toggle = page.getByRole('button', { name: 'Open navigation menu' })
      await toggle.click()
      const link = page.locator('#mobile-navigation').getByRole('link', { name: 'Community', exact: true })
      await link.click()
      await expect(toggle).toHaveAttribute('aria-expanded', 'false')
      await expect(page).toHaveURL(/\/#skool-community$/)
    }
    for (const selector of ['.site-navigation', '#home', '#packages', '#skool-community', '#faqs']) {
      const section = page.locator(selector)
      await section.scrollIntoViewIfNeeded()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      const clipped = await section.locator('a, button, h1, h2, h3, p').evaluateAll((elements) => elements.filter((element) => {
        const box = element.getBoundingClientRect()
        return box.width > 0 && (box.left < -1 || box.right > innerWidth + 1 || element.scrollWidth > element.clientWidth + 2)
      }).map((element) => element.textContent?.trim()))
      expect(clipped, `${selector} has clipped content`).toEqual([])
    }
    if ([390, 1440].includes(width)) {
      for (const selector of ['#skool-community', '#packages', '.hero-journey-dock']) {
        await page.locator(selector).screenshot({ path: testInfo.outputPath(`${selector.slice(1)}-${width}.png`), style: '.site-navigation, nextjs-portal { visibility: hidden !important; }' })
      }
    }
    expect(errors).toEqual([])
  })
}

test('community value stack is readable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL })
  try {
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.locator('#skool-community h2')).toBeVisible()
    await expect(page.locator('#skool-community ul > li')).toHaveCount(4)
    await expect(page.locator('#skool-community').getByRole('link', { name: 'Request Free Review' })).toHaveAttribute('href', '/free-audit#request-audit')
  } finally {
    await context.close()
  }
})

test('community remains reachable in the navigation on a short mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 480 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open navigation menu' }).click()
  const community = page.locator('#mobile-navigation').getByRole('link', { name: 'Community', exact: true })
  await community.focus()
  await community.press('Enter')
  await expect(page).toHaveURL(/\/#skool-community$/)
  await expect(page.getByRole('button', { name: 'Open navigation menu' })).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#skool-community-title')).toBeInViewport()
})

test('community section and navigation pass accessibility checks', async ({ page }) => {
  await page.goto('/')
  await page.locator('#skool-community').scrollIntoViewIfNeeded()
  await page.locator('#faqs').scrollIntoViewIfNeeded()
  await page.locator('#faqs button[aria-controls]').nth(5).click()
  const { violations } = await new AxeBuilder({ page })
    .include('#skool-community').include('#faqs').include('.site-navigation')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([])
})
