import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';

const { Given, When, Then } = createBdd();

// De service worker staat in de andere tests uit; hier maken we een eigen venster waarin hij wel mag.
let appVenster: any;

Given('de app staat klaar voor gebruik zonder internet', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, serviceWorkers: 'allow' });
  appVenster = await context.newPage();
  await appVenster.goto('/');
  await appVenster.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await appVenster.reload();
});

When('ik een adres bezoek dat niet bestaat', async () => {
  // De server antwoordt met een foutpagina; de browser mag dat als mislukte navigatie melden
  await appVenster.goto('/bestaat-niet').catch(() => null);
  await appVenster.waitForTimeout(1000);
});

When('ik zonder internet de startpagina open', async () => {
  await appVenster.context().setOffline(true);
  await appVenster.goto('/');
});

Then('zie ik de startpagina', async () => {
  await expect(appVenster).toHaveTitle(/Voetbal/);
  await appVenster.context().close();
});

Given('ik heb het geluidspaneel geopend', async ({ page }) => {
  await page.locator('#geluidPaneelKnop').click();
  await expect(page.locator('#geluidPaneel')).toBeVisible();
});

When('ik op Escape druk', async ({ page }) => {
  await page.keyboard.press('Escape');
});

Then('is het geluidspaneel dicht', async ({ page }) => {
  await expect(page.locator('#geluidPaneel')).toBeHidden();
});

When('ik het geluidspaneel open en ernaast klik', async ({ page }) => {
  await page.locator('#geluidPaneelKnop').click();
  await expect(page.locator('#geluidPaneel')).toBeVisible();
  await page.mouse.click(20, 300);
});

Given('ik heb het inlogvenster geopend', async ({ page }) => {
  await page.locator('#inlogKnop').click();
});

When('ik twaalf keer op Tab druk', async ({ page }) => {
  for (let i = 0; i < 12; i++) await page.keyboard.press('Tab');
});

Then('staat de aanwijzer van het toetsenbord nog in het inlogvenster', async ({ page }) => {
  expect(await page.evaluate(() => !!document.activeElement?.closest('#inlogPopup'))).toBe(true);
});

Given('ik heb op een telefoon het menu geopend', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(page.locator('#menu')).toHaveClass(/open/);
});

Then('is het menu dicht', async ({ page }) => {
  await expect(page.locator('#menu')).not.toHaveClass(/open/);
});

Then('is elke kleurknop minstens 44 bij 44 punten', async ({ page }) => {
  const maten = await page.locator('.kleur-bal').evaluateAll((knoppen) => knoppen.map((k) => Math.min((k as HTMLElement).offsetWidth, (k as HTMLElement).offsetHeight)));
  expect(maten.length).toBeGreaterThan(0);
  expect(Math.min(...maten)).toBeGreaterThanOrEqual(44);
});

Then('is elke groepsnaam minstens 13 punten groot', async ({ page }) => {
  const maten = await page.locator('.submenu .sub-groep').evaluateAll((namen) => namen.map((n) => parseFloat(getComputedStyle(n).fontSize)));
  expect(maten.length).toBeGreaterThan(0);
  expect(Math.min(...maten)).toBeGreaterThanOrEqual(13);
});

Then('heeft de pagina een titel en een foto voor delen', async ({ page }) => {
  await expect(page.locator(`meta[property='og:title']`)).toHaveCount(1);
  await expect(page.locator(`meta[property='og:image']`)).toHaveCount(1);
});

Given('ik ben op de startpagina van de voetbalsite', async ({ page }) => {
  await page.goto('/');
});

When('ik naar het begin van de startpagina kijk', async ({ page }) => {
  await page.evaluate(() => window.scrollTo(0, 0));
});

Then('staat op de startpagina de knop {string}', async ({ page }, naam: string) => {
  const knop = page.locator('a.knop', { hasText: new RegExp(`^${naam}$`) });
  await expect(knop).toHaveCount(1);
  await expect(knop).toBeVisible();
  await expect(knop).toHaveAttribute('href', '#wij');
});

Then('is de hoofdkop van de startpagina {string}', async ({ page }, kop: string) => {
  const h1 = page.locator('.hero-tekst h1.kop');
  await expect(h1).toBeVisible();
  // De kop staat op twee regels; witruimte tussen de regels telt als één spatie
  await expect.poll(async () => (await h1.innerText()).replace(/\s+/g, ' ').trim()).toBe(kop);
});
