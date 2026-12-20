import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { existsSync } from 'node:fs';
import path from 'node:path';

// De feature files en step definitions; playwright-bdd maakt hier Playwright-tests van (map .features-gen)
const testDir = defineBddConfig({
  features: 'tests/features/**/*.feature',
  steps: 'tests/steps/**/*.ts',
});

// Lokaal (niet op GitHub): staat de standaardbrowser van Playwright er niet, maar wel chromium-1254, gebruik die dan (besluit Remy 20-12-2026).
const lokaleBrowser = process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'ms-playwright/chromium-1254/chrome-win64/chrome.exe');
const launchOptions = !process.env.CI && lokaleBrowser && existsSync(lokaleBrowser) ? { executablePath: lokaleBrowser } : {};

export default defineConfig({
  testDir,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4173',
    serviceWorkers: 'block',        // anders krijgt de test een bewaarde (oude) pagina
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions } }],
  // Start de website lokaal voordat de tests draaien
  webServer: {
    command: 'npm run start',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
  },
});
