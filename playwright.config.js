import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  retries: 0,
  failOnFlakyTests: true,
  reporter: [['list']],
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
  ],
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: { command: 'node scripts/serve.mjs', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
});
