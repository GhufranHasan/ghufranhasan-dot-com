import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const base = new URL(process.env.SITE_CAPTURE_URL || 'http://127.0.0.1:3002')
if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) {
  throw new Error('Capture a local production preview, not an external website.')
}

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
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
  await page.goto(new URL('/', base).href, { waitUntil: 'networkidle', timeout: 90_000 })
  await page.locator('#home h1').waitFor({ state: 'visible' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() =>
    [...document.querySelectorAll('#home img')].every(
      (image) => image.complete && image.naturalWidth > 0
    )
  )
  const screenshot = await page.screenshot({ fullPage: false })
  const image = await sharp(screenshot).webp({ quality: 82 }).toBuffer()
  const destination = path.resolve('public/images/work/personal-rebuild.webp')
  await mkdir(path.dirname(destination), { recursive: true })
  await writeFile(destination, image, { flag: 'wx' })
  console.log(
    JSON.stringify({
      file: destination,
      width: 1440,
      height: 900,
      bytes: image.length,
      capturedAt: new Date().toISOString(),
      source: 'Local production homepage; reduced motion; analytics intercepted',
    })
  )
} finally {
  await browser.close()
}
