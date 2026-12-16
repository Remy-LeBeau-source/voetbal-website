import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, copyFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const { Given, When, Then } = createBdd();
const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
let aantalNa = 0;
let klaargezet = '';

Then('staat naast het logo een versienummer met de datum en tijd erbij', async ({ page }) => {
  const label = page.locator('.logo .versie');
  await expect(label).toBeVisible();
  await expect(label).toHaveText(/^v1\.0\.\d+ \d{2}-\d{2}-\d{4} \d{2}:\d{2}$/);
  const tijd = label.locator('.versie-tijd');
  await expect(tijd).toBeVisible();
  // De datum moet leesbaar zijn: dezelfde donkere kleur als het nummer, niet goud op het gouden label (fout van 16-12-2026)
  const [kleurTijd, kleurLabel] = await Promise.all([tijd, label].map((l) => l.evaluate((e) => getComputedStyle(e).color)));
  expect(kleurTijd, 'kleur van de datum').toBe(kleurLabel);
  await page.locator('.logo').hover();
  await expect(tijd, 'de datum draait niet mee met het logo').toHaveCSS('transform', 'none');
});

Given('er staan wijzigingen op main na STARTER-1 \\(v1.0.2)', async () => {
  aantalNa = Number(git('rev-list', '--count', 'b1e8e83..HEAD'));
  expect(aantalNa, 'er moet minstens één wijziging na STARTER-1 zijn').toBeGreaterThan(0);
});

When('de site voor online wordt klaargezet', async () => {
  const map = mkdtempSync(path.join(tmpdir(), 'versie-'));
  copyFileSync('index.html', path.join(map, 'index.html'));
  execFileSync('node', ['scripts/versie-stempel.mjs', map]);
  klaargezet = readFileSync(path.join(map, 'index.html'), 'utf8');
});

Then('is het versienummer 2 plus het aantal wijzigingen na STARTER-1', async () => {
  expect(klaargezet).toContain(`>v1.0.${2 + aantalNa} <span class="versie-tijd">`);
});

Then('staat de datum en tijd van de laatste wijziging in Nederlandse tijd erbij', async () => {
  const tijd = new Date(git('log', '-1', '--format=%cI'));
  const verwacht = tijd.toLocaleString('nl-NL', { timeZone: 'Europe/Amsterdam', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).replace(/\//g, '-').replace(/,? /, ' ');
  expect(klaargezet).toContain(`<span class="versie-tijd">${verwacht}</span>`);
});
