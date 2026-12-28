import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/site-events', (route) => route.fulfill({ status: 201, contentType: 'application/json', body: '{"accepted":true}' }))
  await page.route(/https:\/\/.*(googletagmanager|google-analytics)\.com\//, (route) => route.abort())
})

test('local Skool wordmark is small, original-colour, and contains no active or remote content', async ({ request }) => {
  const response = await request.get('/images/brands/skool-logo.svg')
  expect(response.status()).toBe(200)
  const body = await response.body()
  expect(body.length).toBeLessThan(10_000)
  const svg = body.toString()
  expect(svg).toContain('viewBox="0 0 2783 905"')
  expect(svg.match(/<path\b/g)).toHaveLength(5)
  for (const colour of ['#263397', '#D3513E', '#E0B467', '#6BB7EE', '#C45946']) expect(svg).toContain(colour)
  expect(svg).not.toMatch(/<(script|foreignObject|image|use)\b|\bon\w+\s*=|(?:href|url)\s*[=(]/i)
})

for (const width of [360, 390, 412, 1440]) {
  test(`Skool logo renders without stretching, overflow, or duplicate accessible names at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/pricing']) {
      await page.goto(path)
      const marks = page.locator('img[src="/images/brands/skool-logo.svg"]')
      await expect(marks).toHaveCount(path === '/' ? 2 : 1)
      for (const mark of await marks.all()) {
        await mark.scrollIntoViewIfNeeded()
        await expect.poll(() => mark.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true)
        await expect(mark).toHaveAttribute('alt', '')
        const box = await mark.boundingBox()
        expect(Math.abs(box!.width / box!.height - 2783 / 905)).toBeLessThan(0.04)
        expect(box!.x).toBeGreaterThanOrEqual(0)
        expect(box!.x + box!.width).toBeLessThanOrEqual(width)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await expect(page.locator('#skool-community')).toContainText('Why Skool is included')
      if (path === '/') await expect(page.locator('#home').getByRole('link', { name: /Implementation clients also get Skool/ })).toHaveAttribute('href', '#skool-community')
      if (path === '/' && [390, 1440].includes(width)) await page.locator('#skool-community').screenshot({ path: testInfo.outputPath(`skool-community-${width}.png`), style: '.site-navigation, .site-sticky-cta, nextjs-portal { visibility: hidden !important; }' })
    }
  })
}

test('logo placements preserve accessible community content', async ({ page }) => {
  await page.goto('/')
  await page.locator('#skool-community').scrollIntoViewIfNeeded()
  const { violations } = await new AxeBuilder({ page }).include('#skool-community').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([])
})
