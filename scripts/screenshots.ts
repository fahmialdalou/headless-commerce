import { mkdir } from 'node:fs/promises';
import { chromium, devices } from '@playwright/test';

const BASE = process.env['BASE_URL'] ?? 'http://localhost:3100';
const OUT = 'docs/screenshots';

const browser = await chromium.launch();
await mkdir(OUT, { recursive: true });

const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await desktop.newPage();
const shots: Array<[string, string]> = [
  ['home-en-de', '/en-de'],
  ['collection-de-de', '/de-de/collections/ceramics'],
  ['product-en-gb', '/en-gb/products/washed-linen-duvet-cover'],
];
for (const [name, path] of shots) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${OUT}/${name}.png` });
}
await page.goto(`${BASE}/en-de/products/arc-stoneware-mug`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Add to cart' }).click();
await page.getByRole('status').filter({ hasText: 'Added' }).waitFor();
await page.goto(`${BASE}/en-de/products/linen-napkins`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Add to cart' }).click();
await page.getByRole('status').filter({ hasText: 'Added' }).waitFor();
await page.goto(`${BASE}/en-de/cart`, { waitUntil: 'networkidle' });
await page.screenshot({ path: `${OUT}/cart-en-de.png` });

const mobile = await browser.newContext({ ...devices['iPhone 15'] });
const phone = await mobile.newPage();
await phone.goto(`${BASE}/de-de/products/arc-stoneware-mug`, { waitUntil: 'networkidle' });
await phone.screenshot({ path: `${OUT}/product-mobile-de-de.png` });

await browser.close();
console.log(`Screenshots written to ${OUT}`);
