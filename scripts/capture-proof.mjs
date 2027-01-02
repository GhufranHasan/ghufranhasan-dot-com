import { chromium } from '@playwright/test'
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const origin = 'https://ghufranhasan.com'
const out = 'test-results/proof-captures'
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const [name, width, height] of [
    ['desktop', 1920, 1080], ['laptop', 1366, 768], ['tablet', 768, 1024], ['mobile', 375, 812],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      return url.origin === origin && route.request().method() === 'GET' &&
        (!url.pathname.startsWith('/api/') || url.pathname === '/api/privacy/consent')
        ? route.continue() : route.abort()
    })
    const response = await page.goto(origin, { waitUntil: 'load', timeout: 45000 })
    if (!response?.ok()) throw new Error('Could not load published page')
    await page.getByRole('heading', { level: 1, name: /Turn LinkedIn attention into qualified enquiries/i }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    const capture = await page.screenshot({ animations: 'disabled' })
    const result = await sharp(capture).webp({ quality: 92, effort: 5 }).toFile(out + '/personal-rebuild-' + name + '.webp')
    console.log(name, width, height, result.size)
    await page.close()
  }
} finally {
  await browser.close()
}
