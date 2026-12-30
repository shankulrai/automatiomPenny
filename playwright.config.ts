import { defineConfig } from '@playwright/test';
import { env } from './src/config/env';
import { Timeouts } from './src/config/timeouts';

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  timeout: Timeouts.TEST,
  expect: { timeout: Timeouts.EXPECT },
  fullyParallel: true,
  forbidOnly: env.CI,
  retries: env.CI ? 2 : 0,
  // More than two visible browsers overload a laptop and cause false timeouts.
  workers: env.CI ? 4 : 2,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['junit', { outputFile: 'reports/junit/results.xml' }],
    ['json', { outputFile: 'reports/json/results.json' }],
    ...(env.CI ? [['github'] as const] : []),
  ],

  use: {
    baseURL: env.BASE_URL,
    headless: false,
    actionTimeout: Timeouts.ACTION,
    navigationTimeout: Timeouts.NAVIGATION,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'api',
      testDir: './tests/api',
    },
  ],
});
