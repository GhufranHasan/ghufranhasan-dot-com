import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { communityFaqs } from '../../src/data/faqs'
import { SKOOL_SERVICES_URL, skoolServices } from '../../src/data/community'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/site-events', (route) => route.fulfill({
    status: 201, contentType: 'application/json', body: '{"accepted":true}',
  }))
  await page.route(/https:\/\/.*(googletagmanager|google-analytics)\.com\//, (route) => route.abort())
})

test('Skool growth services describe client-owned communities and link to the review and onboarding', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto')
  const hero = page.locator('#home')
  await expect(hero.locator('h1')).toHaveText('Turn LinkedIn attention into qualified enquiries.')
  await expect(hero.getByRole('link', { name: 'Get my free review' })).toHaveAttribute('href', '/free-audit')
  await expect(hero.getByRole('link', { name: 'See a sample review' })).toHaveAttribute('href', '/#audit-examples')
  await page.locator('.site-navigation summary').filter({ hasText: 'Services' }).click()
  const community = page.locator('#skool-community')
  await expect(community).toHaveCount(1)
  await expect(community.locator('ul > li h3')).toHaveText([
    'Promote your community',
    'Onboard new members',
    'Grow paid memberships',
    'Keep members active',
  ])
  await expect(community).toContainText('custom add-on')
  await expect(community).toContainText('You run the community.')
  expect(await community.evaluate((section) => section.previousElementSibling?.id)).toBe('packages')
  await expect(page.locator('footer').getByRole('link', { name: 'Skool Growth', exact: true })).toHaveAttribute('href', SKOOL_SERVICES_URL)
  await expect(community.getByRole('link', { name: 'Discuss Skool onboarding' })).toHaveAttribute('href', '/contact#add-ons')

  const navigation = page.locator('nav.site-navigation').getByRole('link', { name: 'Skool Growth', exact: true })
  await navigation.focus()
  await navigation.press('Enter')
  await expect(page).toHaveURL(/\/#skool-community$/)
  await expect(community.getByRole('heading', { level: 2 })).toBeInViewport({ timeout: 15_000 })

  const response = await request.get('/free-audit')
  expect(response.status()).toBe(200)
  expect(await response.text()).toContain('id="request-audit"')
})

test('homepage and detailed pricing agree on the scope of Skool growth services', async ({ page }) => {
  for (const path of ['/', '/pricing']) {
    await page.goto(path)
    const cards = page.locator('#packages article')
    await expect(cards).toHaveCount(3)
    const extras = page.locator('#packages #addons')
    await extras.locator('summary').click()
    for (const service of Object.values(skoolServices)) {
      await expect(extras).toContainText(service.label)
      await expect(extras).toContainText(service.description)
    }
    await expect(cards.nth(0)).toContainText('Free review')
    await expect(page.locator('main')).not.toContainText(/my (own )?(Skool )?community|community access|join the Skool community/i)
    await expect(cards.nth(1)).toContainText('$300')
    await expect(cards.nth(1)).toContainText('2–3 business days')
    await expect(cards.nth(2)).toContainText('From $1,200')
    await expect(cards.nth(2)).toContainText('10 business days')
    await expect(cards.nth(2)).toContainText('one page for one offer')
    await expect(extras).toContainText('Custom')
    await expect(page.locator('#skool-community')).toHaveCount(1)
    await extras.getByRole('link', { name: 'Explore Skool growth services' }).click()
    await expect(page).toHaveURL(path + '#skool-community')
    await expect(page.locator('#skool-community-title')).toBeInViewport()
  }
})

test('all eight home FAQs work by keyboard and match structured data; full FAQ includes the new answers', async ({ page }) => {
  await page.goto('/')
  const buttons = page.locator('#faqs button[aria-expanded]')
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
  expect(structuredFaqs.map((faq) => faq.name)).toEqual(await buttons.evaluateAll((items) => items.map((item) => item.querySelector('[data-question]')?.textContent)))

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
    if (width < 881) {
      const toggle = page.getByRole('button', { name: 'Open navigation menu' })
      await toggle.click()
      await page.locator('#mobile-navigation summary').filter({ hasText: 'Services' }).click()
      const link = page.locator('#mobile-navigation').getByRole('link', { name: 'Skool Growth', exact: true })
      await link.click()
      await expect(toggle).toHaveAttribute('aria-expanded', 'false')
      await expect(page).toHaveURL(/\/#skool-community$/)
    } else {
      await expect(page.locator('button[aria-controls=mobile-navigation]')).toBeHidden()
      await expect(page.locator('.site-navigation summary')).toHaveText(['Services', 'Work', 'Resources'])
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
      for (const selector of ['#skool-community', '#packages', '#audit-examples']) {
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
    await expect(page.locator('#skool-community').getByRole('link', { name: 'Get my free review' })).toHaveAttribute('href', '/free-audit')
  } finally {
    await context.close()
  }
})

test('community remains reachable in the navigation on a short mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 480 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open navigation menu' }).click()
  await page.locator('#mobile-navigation summary').filter({ hasText: 'Services' }).click()
  const community = page.locator('#mobile-navigation').getByRole('link', { name: 'Skool Growth', exact: true })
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
  await page.locator('#faqs button[aria-expanded]').nth(5).click()
  const { violations } = await new AxeBuilder({ page })
    .include('#skool-community').include('#faqs').include('.site-navigation')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([])
})
