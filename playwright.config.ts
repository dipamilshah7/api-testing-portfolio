import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

// Defaults point at the public sandboxes, so the suite runs with no .env at all.
// Override any of them in .env, for example to test a local Docker copy of Restful-booker.
process.env.BOOKER_URL ??= 'https://restful-booker.herokuapp.com';
process.env.BOOKER_USER ??= 'admin';
process.env.BOOKER_PWD ??= 'password123';
process.env.SOAP_URL ??= 'http://www.dneonline.com/calculator.asmx';

export default defineConfig({
  testDir: './tests',
  // API tests need no browser, so these are plain projects without device settings.
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Public sandboxes are shared and sometimes slow to wake, so CI retries once.
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list'], ['html']],
  use: {
    extraHTTPHeaders: { Accept: 'application/json' },
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'restful-booker',
      testDir: './tests/api/restful-booker',
      use: { baseURL: process.env.BOOKER_URL },
    },
    {
      name: 'soap',
      testDir: './tests/api/soap',
    },
    {
      name: 'jsonplaceholder',
      testDir: './tests/api/jsonplaceholder',
    },
  ],
});
