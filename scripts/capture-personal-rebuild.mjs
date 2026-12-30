import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const base = new URL(process.env.SITE_CAPTURE_URL || 'http://127.0.0.1:3002')
if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) {
  throw new Error('Capture a local preview, not an external website.')
}

const views = [
  ['desktop', 1920, 1080, 'Graphic Designer'],
  ['laptop', 1366, 768, 'Personal Branding Strategist'],
  ['tablet', 768, 1024, 'Video Editor'],
  ['mobile', 375, 812, 'Copywriter'],
]

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const context = await browser.newContext({
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await page.route('**/api/site-events', (route) =>
    route.fulfill({ status: 201, contentType: 'application/json', body: '{"accepted":true}' })
  )
  await page.route(/https:\/\/.*(googletagmanager|google-analytics)\.com\//, (route) =>
    route.abort()
  )
  const directory = path.resolve('public/images/work')
  await mkdir(directory, { recursive: true })
  for (const [device, width, height, role] of views) {
    await page.setViewportSize({ width, height })
    await page.goto(new URL('/', base).href, { waitUntil: 'domcontentloaded', timeout: 90_000 })
    await page.locator('#home h1').waitFor()
    const carousel = page.locator('#home [aria-roledescription="carousel"]')
    await carousel.getByRole('button', { name: 'Pause examples' }).waitFor({ state: 'hidden' })
    if (device === 'desktop') {
      await page.getByRole('button', { name: 'Reject', exact: true }).click()
    }
    const example = carousel.getByRole('button', { name: `Show ${role} example` })
    await example.click()
    await page.evaluate(async () => {
      window.scrollTo({ top: 0, behavior: 'instant' })
      await document.fonts.ready
      await Promise.all(Array.from(document.querySelectorAll('.site-navigation img, #home img'), img => img.decode()))
    })
    if (await example.getAttribute('aria-current') !== 'true' || await page.evaluate(() =>
      window.scrollY !== 0 || document.documentElement.scrollWidth > innerWidth
    )) throw new Error(`Unexpected homepage layout at ${width}px`)
    const screenshot = await page.screenshot({
      animations: 'disabled',
      style: 'nextjs-portal { visibility: hidden !important }',
    })
    const image = await sharp(screenshot).webp({ quality: 93 }).toBuffer()
    const file = path.join(directory, `personal-rebuild-${device}.webp`)
    await writeFile(file, image)
    console.log(JSON.stringify({ device, width, height, bytes: image.length, capturedAt: new Date().toISOString() }))
  }
} finally {
  await browser.close()
}
