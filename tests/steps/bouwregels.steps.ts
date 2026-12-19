import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { execFileSync, spawnSync } from 'node:child_process';

// Het script is een ES-module; de steps draaien als CommonJS. Daarom stempelt een los Node-proces alle gevallen in één keer.
const stempelAlle = (gevallen: { html: string; versie: string; tijd: string }[]): string[] => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e',
  "import { stempel } from './scripts/versie-stempel.mjs'; let d=''; process.stdin.on('data', c => d += c).on('end', () => process.stdout.write(JSON.stringify(JSON.parse(d).map(g => stempel(g.html, g)))));"],
  { input: JSON.stringify(gevallen), encoding: 'utf8' }));

const { Given, When, Then } = createBdd();
let uitkomsten: { html: string; uit: string; versie: string; tijd: string }[] = [];

Given('in de browser staat als penaltyrecord de tekst {string}', async ({ page }, tekst: string) => {
  await page.addInitScript((w) => localStorage.setItem('penalty-record', w), JSON.stringify(tekst));
});
Given('in de browser staat als penaltyrecord de waarde {word}', async ({ page }, waarde: string) => {
  await page.addInitScript((w) => localStorage.setItem('penalty-record', w), waarde);
});
When('ik naar de startpagina van de voetbalsite ga', async ({ page }) => { await page.goto('/'); });
Then('staat er geen geknoeid plaatje op de pagina', async ({ page }) => {
  await expect(page.locator('#geknoeid')).toHaveCount(0);
});
Then('toont het penaltyspel {string}', async ({ page }, tekst: string) => {
  await expect(page.locator('#spelInfo')).toContainText(tekst);
});

// Vaste startwaarde, zodat de test elke keer hetzelfde doet
function maker(zaad: number) { return () => ((zaad = (zaad * 1103515245 + 12345) % 2147483648) / 2147483648); }

When('ik het versielabel {int} keer stempel met gemaakte versies en tijden', async ({}, aantal: number) => {
  const r = maker(19122026);
  const n = (max: number) => Math.floor(r() * max);
  const twee = (x: number) => String(x).padStart(2, '0');
  uitkomsten = [];
  for (let i = 0; i < aantal; i++) {
    const versie = `v1.0.${n(100000)}`;
    const tijd = `${twee(1 + n(28))}-${twee(1 + n(12))}-${2000 + n(100)} ${twee(n(24))}:${twee(n(60))}`;
    const oud = r() < 0.5 ? '' : `v1.0.${n(99)} <span class="versie-tijd">oud</span>`;
    const html = `<a class="logo">S&amp;N<small class="versie" aria-label="v">${oud}</small></a><p>${'x'.repeat(n(50))}</p>`;
    uitkomsten.push({ html, uit: '', versie, tijd });
  }
  stempelAlle(uitkomsten).forEach((uit, i) => { uitkomsten[i].uit = uit; });
});
Then('staat er elke keer precies één label met die versie en tijd', async () => {
  for (const u of uitkomsten) {
    const labels = u.uit.match(/<small class="versie"[^>]*>[\s\S]*?<\/small>/g) ?? [];
    expect(labels).toEqual([`<small class="versie" aria-label="v">${u.versie} <span class="versie-tijd">${u.tijd}</span></small>`]);
  }
});
Then('is de rest van de pagina elke keer onveranderd', async () => {
  const zonderLabel = (h: string) => h.replace(/<small class="versie"[^>]*>[\s\S]*?<\/small>/, '');
  for (const u of uitkomsten) expect(zonderLabel(u.uit)).toBe(zonderLabel(u.html));
});

Then('past de pagina zonder zijwaarts schuiven op desktop en telefoon, met een schermafdruk van elk', async ({ page, $testInfo }) => {
  for (const [naam, maat] of [['desktop', { width: 1280, height: 800 }], ['telefoon', { width: 390, height: 844 }]] as const) {
    await page.setViewportSize(maat);
    await page.waitForTimeout(300);
    const breed = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(breed, `${naam}: pagina schuift zijwaarts`).toBeLessThanOrEqual(0);
    await $testInfo.attach(`startpagina-${naam}.png`, { body: await page.screenshot(), contentType: 'image/png' });
  }
});

Given('in de browser staat als ingelogde naam {string}', async ({ page }, naam: string) => {
  await page.addInitScript((w) => localStorage.setItem('ingelogd', w), JSON.stringify(naam));
});
Then('ben ik niet ingelogd', async ({ page }) => {
  await expect(page.locator('#accountNaam')).toBeHidden();
  await expect(page.locator('#uitlogKnop')).toBeHidden();
  await expect(page.locator('#inlogKnop')).toBeVisible();
});

let stempelFout = '';
When('ik een pagina met {int} versielabels stempel', async ({}, aantal: number) => {
  const html = '<small class="versie">oud</small>'.repeat(aantal) + '<p>rest</p>';
  const uit = spawnSync(process.execPath, ['--input-type=module', '-e',
    "import { stempel } from './scripts/versie-stempel.mjs'; let d=''; process.stdin.on('data', c => d += c).on('end', () => { try { stempel(d, { versie: 'v1.0.1', tijd: '01-01-2026 00:00' }); console.log('GEEN FOUT'); } catch (e) { console.log(e.message); } });"],
    { input: html, encoding: 'utf8' });
  stempelFout = uit.stdout.trim();
});
Then('geeft het versiescript de fout {string}', async ({}, fout: string) => {
  expect(stempelFout).toBe(fout);
});
