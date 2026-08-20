import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
dotenv.config({ path: path.resolve(__dirname, '.env') });

// Determine environment dynamically based on command line or .env file
const env = process.env.ENV || (process.env.BASE_URL?.includes('demo') ? 'demo' : 'live');
const authFile = `playwright/.auth/user-${env}.json`;
const defaultBaseUrl = env === 'live' ? 'https://hitechdairy.in' : 'https://demo.hitechdairy.in';
const targetBaseUrl = process.env.ENV ? defaultBaseUrl : (process.env.BASE_URL || defaultBaseUrl);

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  timeout: 0,
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.WORKERS ? parseInt(process.env.WORKERS, 10) : 4,
  reporter: [['list']],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: targetBaseUrl,
    ignoreHTTPSErrors: true,
    launchOptions: {
      headless: process.argv.includes('--headed') ? false : true,
      slowMo: 0, // Maximum execution speed
      args: ['--start-maximized']
    },

    screenshot: 'off',
    trace: 'off',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: null,
        deviceScaleFactor: undefined,
      }
    },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: null,
        deviceScaleFactor: undefined,
        storageState: authFile,
      },
      dependencies: ['setup'],
    },
    // We can enable others if needed later.
  ],
});
