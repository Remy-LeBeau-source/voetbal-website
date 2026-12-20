import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';

// De feature files en step definitions; playwright-bdd maakt hier Playwright-tests van (map .features-gen)
const testDir = defineBddConfig({
  features: 'tests/features/**/*.feature',
  steps: 'tests/steps/**/*.ts',
});

// Lokaal (niet op GitHub): staat de standaardbrowser van Playwright er niet, maar wel chromium-1254, gebruik die dan (besluit Remy 20-12-2026).
const lokaleBrowser = process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'ms-playwright/chromium-1254/chrome-win64/chrome.exe');
const launchOptions = !process.env.CI && lokaleBrowser && existsSync(lokaleBrowser) ? { executablePath: lokaleBrowser } : {};

// Poort van de lokale testserver. Een git-worktree (map waarin .git een bestand is) krijgt vanzelf een eigen poort,
// zodat tests in meer werkmappen tegelijk nooit elkaars server (en dus elkaars bestanden) gebruiken. POORT=... gaat voor.
const inWorktree = existsSync('.git') && statSync('.git').isFile();
const POORT = Number(process.env.POORT) || (inWorktree ? 4200 + [...process.cwd()].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 700, 7) : 4173);
const ADRES = `http://localhost:${POORT}`;

export default defineConfig({
  testDir,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: ADRES,
    serviceWorkers: 'block',        // anders krijgt de test een bewaarde (oude) pagina
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions } }],
  // Start de website lokaal voordat de tests draaien
  webServer: {
    // Rechtstreeks via node, zodat het ook werkt in een werkmap zonder eigen node_modules (git-worktree in de repo)
    command: `"${process.execPath}" "${require.resolve('http-server/bin/http-server')}" . -p ${POORT} -c-1 --silent`,
    url: ADRES,
    reuseExistingServer: true,
  },
});
