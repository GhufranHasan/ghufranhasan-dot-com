import { expect, test } from '@playwright/test'
import { linkedinViews, websiteViews } from '../../src/data/personalRebuild'

test('original screenshots remain linked without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  try {
    await page.goto('/proof', { waitUntil: 'domcontentloaded' })
    const urls = await page.locator('main noscript a, #linkedin a[aria-haspopup="dialog"]').evaluateAll(links =>
      links.map(link => link.getAttribute('href'))
    )
    expect(urls).toEqual([...websiteViews, ...linkedinViews].map(view => view.src))
  } finally {
    await page.close()
  }
})

test('the personal study shows seven readable, keyboard-accessible captures', async ({ page }, info) => {
  test.setTimeout(150_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/site-events', route => route.fulfill({ json: {} }))
  await page.goto('/proof', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('article[id^="proof-"]')).toHaveCount(1)
  await expect(page.locator('#proof-1 #website, #proof-1 #linkedin')).toHaveCount(2)
  await expect(page.getByText(/^Proof \d+/)).toHaveCount(0)
  await expect(page.locator('main h1')).toHaveCount(1)
  await expect(page.locator('#linkedin a[target=_blank]').first()).toHaveAttribute('href', /linkedin\.com\/in\/ghufranhasan/)
  for (const width of [1440, 820, 640, 360]) {
    await page.setViewportSize({ width, height: width === 360 ? 800 : 960 })
    for (const [id, views] of [['website', websiteViews], ['linkedin', linkedinViews]] as const) {
      const section = page.locator('#' + id)
      const links = section.getByRole('link', { name: /^Enlarge/ })
      await expect(links).toHaveCount(id === 'website' ? 1 : 3)
      if (id === 'linkedin') {
        const cards = await links.evaluateAll(items => items.map(item => {
          const { left, right, top, bottom } = item.getBoundingClientRect()
          return { label: item.getAttribute('aria-label'), left, right, top, bottom }
        }))
        expect(cards.map(card => card.label)).toEqual([
          'Enlarge Profile & headline screenshot',
          'Enlarge Featured screenshot',
          'Enlarge About screenshot',
        ])
        const [profile, featured, about] = cards
        expect(featured.left).toBe(profile.left)
        expect(featured.right).toBe(profile.right)
        expect(featured.top).toBeGreaterThan(profile.bottom)
        if (width >= 640) {
          expect(about.left).toBeGreaterThan(profile.right)
          expect(about.top).toBe(profile.top)
          expect(Math.abs(about.bottom - featured.bottom)).toBeLessThan(3)
        } else {
          expect(about.left).toBe(profile.left)
          expect(about.top).toBeGreaterThan(featured.bottom)
        }
      }
      for (const [index, view] of views.entries()) {
        if (id === 'website') await section.getByRole('button', { name: view.title }).click()
        const link = links.nth(id === 'website' ? 0 : index)
        await link.scrollIntoViewIfNeeded()
        await expect(link).toHaveAttribute('href', view.src)
        await expect(link.locator('img')).toHaveCount(1)
        const size = await link.locator('img').evaluate(async (node: HTMLImageElement) => {
          await node.decode()
          const { width, height } = node.getBoundingClientRect()
          const frame = getComputedStyle(node.parentElement!)
          const bezel = parseFloat(frame.paddingTop) + parseFloat(frame.paddingBottom)
          return {
            natural: [node.naturalWidth, node.naturalHeight],
            distortion: Math.abs(height - width * node.naturalHeight / node.naturalWidth),
            unusedHeight: Math.abs(node.parentElement!.clientHeight - bezel - height),
          }
        })
        expect(size.natural).toEqual([view.width, view.height])
        expect(size.distortion).toBeLessThan(1)
        expect(size.unusedHeight).toBeLessThan(1)
      }
      await section.screenshot({
        path: info.outputPath(id + '-' + width + '.png'),
        style: 'nextjs-portal, .site-navigation { visibility: hidden !important; }',
      })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      if (id === 'website') await section.getByRole('button', { name: 'Desktop' }).click()
      await links.first().click()
      const viewer = page.getByRole('dialog')
      await expect(viewer).toBeVisible()
      await expect(viewer.locator('img')).toHaveAttribute('src', views[0].src)
      await page.keyboard.press('ArrowLeft')
      await expect(viewer.getByRole('link')).toHaveAttribute('href', views[views.length - 1].src)
      await viewer.getByRole('button', { name: 'Next screenshot' }).click()
      await page.keyboard.press('ArrowRight')
      await expect(viewer.locator('img')).toHaveAttribute('src', views[1].src)
      await expect(viewer.getByRole('button', { name: 'Close screenshots' })).toBeInViewport({ ratio: 1 })
      await expect(viewer.getByRole('link')).toBeInViewport({ ratio: 1 })
      await page.keyboard.press('Escape')
      await expect(viewer).toBeHidden()
      await expect(links.first()).toBeFocused()
    }
  }
})
