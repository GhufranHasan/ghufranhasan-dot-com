import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/dashboard-ui', workers: 1, fullyParallel: false, timeout: 90_000,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:3006', channel: process.env.CI ? undefined : 'chrome',
    viewport: { width: 1440, height: 1000 }, screenshot: 'only-on-failure', trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node tests/fixtures/dashboard-ui/prepare.mjs && node node_modules/next/dist/bin/next dev tests/fixtures/dashboard-ui --webpack --hostname 127.0.0.1 --port 3006',
    url: 'http://127.0.0.1:3006', reuseExistingServer: false, timeout: 120_000,
  },
})
