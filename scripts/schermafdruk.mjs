// Schermafdrukken van de site op desktop en telefoon: als bewijs en om een wijziging te bekijken (bouwen.md §2.3).
//
// Gebruik: node scripts/schermafdruk.mjs <uitvoermap> [--klik=<selector> ...] [--heel] [selector ...]
//   zonder selector : de kop, elke sectie in <main> en de voettekst, elk als eigen plaatje
//   met selectors   : elk element bovenaan in beeld (één scherm); met --heel het hele element
//   --klik=<sel>    : klik eerst hierop (bijv. een menu of popup openen), in de gegeven volgorde
// Het script zet zelf een kleine server op een vrije poort op de map waarin je staat; er hoeft niets te draaien.
// Het meldt ook fouten in de pagina en of de pagina zijwaarts schuift. Eindcode 1 bij een fout in de pagina.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const map = args.find((a) => !a.startsWith('--'));
if (!map) { console.error('Gebruik: node scripts/schermafdruk.mjs <uitvoermap> [--klik=<selector>] [--heel] [selector ...]'); process.exit(2); }
const klikken = args.filter((a) => a.startsWith('--klik=')).map((a) => a.slice(7));
const heel = args.includes('--heel');
const selectors = args.filter((a) => !a.startsWith('--')).slice(1);
mkdirSync(map, { recursive: true });

const SOORT = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const wortel = process.cwd();
const server = createServer(async (vraag, antwoord) => {
  const pad = decodeURIComponent(new URL(vraag.url, 'http://x').pathname);
  const bestand = path.join(wortel, pad.endsWith('/') ? pad + 'index.html' : pad);
  if (!bestand.startsWith(wortel)) { antwoord.writeHead(403).end(); return; }
  try { const inhoud = await readFile(bestand); antwoord.writeHead(200, { 'content-type': SOORT[path.extname(bestand)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(inhoud); }
  catch { antwoord.writeHead(404).end('niet gevonden'); }
});
await new Promise((klaar) => server.listen(0, '127.0.0.1', klaar));
const adres = `http://127.0.0.1:${server.address().port}/`;

const lokaal = process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'ms-playwright/chromium-1254/chrome-win64/chrome.exe');
const browser = await chromium.launch(!process.env.CI && lokaal && existsSync(lokaal) ? { executablePath: lokaal } : {});
const SCHERMEN = { desktop: { viewport: { width: 1280, height: 800 } }, telefoon: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } };
const naamVan = (s) => s.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'element';
let fouten = 0;

for (const [scherm, opties] of Object.entries(SCHERMEN)) {
  const context = await browser.newContext({ ...opties, serviceWorkers: 'block', locale: 'nl-NL' });
  const page = await context.newPage();
  page.on('pageerror', (e) => { fouten++; console.log(`FOUT in pagina (${scherm}): ${e.message}`); });
  page.on('console', (m) => { if (m.type() === 'error') console.log(`console-fout (${scherm}): ${m.text()}`); });
  await page.goto(adres, { waitUntil: 'load' });
  await page.waitForTimeout(900);
  for (const k of klikken) { await page.locator(k).first().click(); await page.waitForTimeout(500); }
  const breed = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  console.log(`${scherm}: ${breed > 0 ? `SCHUIFT ZIJWAARTS (${breed}px te breed)` : 'past in de breedte'}`);

  const doelen = selectors.length ? selectors
    : await page.evaluate(() => ['header', ...[...document.querySelectorAll('main > section')].map((s) => (s.id ? '#' + s.id : null)).filter(Boolean), 'footer']);
  for (const sel of doelen) {
    const el = page.locator(sel).first();
    if (!(await el.count())) { console.log(`  niet gevonden: ${sel}`); continue; }
    const bestand = path.join(map, `${naamVan(sel)}-${scherm}.png`);
    try {
      // 'instant': de site scrolt zacht, en een tweede scroll zou de eerste afbreken
      await el.evaluate((e) => { e.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy({ top: -72, behavior: 'instant' }); });
      await page.waitForTimeout(800);
      if (heel || !selectors.length) await el.screenshot({ path: bestand, animations: 'disabled' });
      else await page.screenshot({ path: bestand, animations: 'disabled' });
      console.log(`  ${bestand}`);
    } catch (e) { console.log(`  mislukt: ${sel}: ${String(e.message).split('\n')[0]}`); }
  }
  await context.close();
}
await browser.close();
server.close();
process.exit(fouten ? 1 : 0);
