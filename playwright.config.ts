import { defineConfig } from '@playwright/test';
import { settings } from './lib/settings';

/**
 * One browser at a phone's width, one flow at a time, no retries: a flow can place a real
 * order, so it runs once. Everything a person changes is in .env (see .env.example).
 */
export default defineConfig({
  testDir: './flows',
  outputDir: './test-results',
  workers: 1,
  retries: 0,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: [['list']],
  use: {
    baseURL: settings.storeUrl,
    headless: !settings.headed,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    trace: 'retain-on-failure',
    launchOptions: { slowMo: settings.headed ? settings.slowMo : 0 },
  },
});
