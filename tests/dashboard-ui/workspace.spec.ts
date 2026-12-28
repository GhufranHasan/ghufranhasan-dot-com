import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('switch preview, discard, successful save and failed save behave correctly without live records', async ({ page }) => {
  await page.goto('/?view=settings')
  const instagram = page.getByRole('switch', { name: 'Show Instagram', exact: true })
  const preview = page.getByRole('complementary', { name: 'Social links preview' })
  const save = page.getByRole('button', { name: 'Save changes', exact: true })
  await expect(save).toBeDisabled()
  await instagram.press('Space')
  await expect(preview.getByRole('link', { name: 'Instagram', exact: true })).toHaveCount(0)
  await expect(save).toBeEnabled()
  await page.getByRole('button', { name: 'Discard changes' }).click()
  await expect(instagram).toBeChecked()
  await expect(save).toBeDisabled()

  await page.getByRole('switch', { name: 'Show All Links button' }).press('Space')
  await expect(preview.getByRole('button', { name: 'All Links' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Discard changes' }).click()
  await page.getByRole('switch', { name: 'Display social links' }).press('Space')
  await expect(preview.locator('[data-social-links]')).toHaveCount(0)
  await expect(instagram).toBeChecked()
  await page.getByRole('button', { name: 'Discard changes' }).click()

  await instagram.press('Space')
  await page.route('**/api/dashboard/settings/social', async (route) => {
    const body = route.request().postDataJSON()
    expect(body.version).toBe(1)
    expect(body.settings.visibility.instagram).toBe(false)
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ settings: body.settings, version: 2, updatedAt: new Date().toISOString(), published: true }) })
  })
  await save.click()
  await expect(page.getByRole('status')).toContainText('saved and published')
  await expect(save).toBeDisabled()
  await instagram.press('Space')
  await page.unroute('**/api/dashboard/settings/social')
  await page.route('**/api/dashboard/settings/social', (route) => route.fulfill({ status: 409, contentType: 'application/json', body: '{"error":"Settings changed in another tab. Reload the latest settings before saving."}' }))
  await save.click()
  await expect(page.locator('form').getByRole('alert')).toContainText('another tab')
  await expect(instagram).toBeChecked()
  await expect(save).toBeEnabled()
})

test('dirty navigation can be cancelled and expired sessions conceal the settings', async ({ page }) => {
  await page.goto('/?view=settings')
  await page.getByRole('switch', { name: 'Show Facebook' }).press('Space')
  page.once('dialog', (dialog) => dialog.dismiss())
  await page.getByRole('link', { name: 'Analytics', exact: true }).click()
  await expect(page).toHaveURL(/view=settings/)
  await page.route('**/api/dashboard/settings/social', (route) => route.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"Dashboard access required."}' }))
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard locked' })).toBeVisible()
  await expect(page.getByRole('switch')).toHaveCount(0)
})

for (const width of [360, 390, 412, 820, 1024, 1440]) {
  test(`focused workspace and settings fit at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/?view=settings')
    if (width < 1024) {
      await page.getByRole('button', { name: 'Open dashboard navigation' }).click()
      const dialog = page.getByRole('dialog', { name: 'Dashboard navigation' })
      await expect(dialog).toBeVisible()
      await dialog.getByRole('link', { name: 'Analytics', exact: true }).click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Analytics', { timeout: 20_000 })
      await page.getByRole('button', { name: 'Open dashboard navigation' }).click()
      await page.getByRole('dialog').getByRole('link', { name: 'Settings', exact: true }).click()
      await expect(page).toHaveURL(/view=settings/, { timeout: 20_000 })
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Website settings', { timeout: 20_000 })
      await expect(page.getByRole('dialog')).toHaveCount(0)
    }
    for (const element of await page.getByRole('switch').all()) await expect(element).toBeEnabled()
    await page.getByRole('button', { name: 'Save changes' }).scrollIntoViewIfNeeded()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const clipped = await page.locator('h1,h2,h3,button,p').evaluateAll((elements) => elements.filter((item) => {
      const box = item.getBoundingClientRect()
      return box.width > 0 && (box.left < -1 || box.right > innerWidth + 1 || item.scrollWidth > item.clientWidth + 2)
    }).map((item) => item.textContent))
    expect(clipped).toEqual([])
    if ([390, 1440].includes(width)) await page.screenshot({ path: testInfo.outputPath(`settings-${width}.png`), fullPage: true })
  })
}

test('each navigation view contains only its relevant screen and preserves period', async ({ page }) => {
  for (const view of ['overview', 'analytics', 'leads', 'subscribers', 'events', 'database', 'settings']) {
    await page.goto(`/?view=${view}&period=90`)
    await expect(page.locator('[data-dashboard-view]')).toHaveAttribute('data-dashboard-view', view)
    await expect(page.getByRole('navigation', { name: 'Dashboard', exact: true }).getByRole('link', { name: 'Settings', exact: true })).toHaveAttribute('href', '/dashboard?view=settings&period=90')
    if (view === 'settings') await expect(page.getByRole('switch')).toHaveCount(11)
    else await expect(page.getByRole('switch')).toHaveCount(0)
    if (view === 'leads') await expect(page.getByRole('searchbox', { name: 'Search leads' })).toBeVisible()
    if (view === 'overview') await expect(page.locator('#subscribers')).toHaveCount(0)
  }
})

test('settings and mobile navigation meet accessibility checks', async ({ page }) => {
  await page.goto('/?view=settings')
  const audit = async () => {
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(result.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => ({ target: node.target, summary: node.failureSummary })) }))).toEqual([])
  }
  await audit()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Open dashboard navigation' }).click()
  await audit()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Open dashboard navigation' })).toBeFocused()
})

test('unavailable settings do not expose editable controls', async ({ page }) => {
  await page.goto('/?view=settings&unavailable=true')
  await expect(page.getByRole('heading', { name: 'Settings storage needs attention' })).toBeVisible()
  await expect(page.getByRole('switch')).toHaveCount(0)
})
