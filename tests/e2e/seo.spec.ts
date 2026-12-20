import { createHmac } from 'node:crypto';
import { expect, test } from '@playwright/test';

test('product pages carry canonical, hreflang and market-specific JSON-LD', async ({ page }) => {
  await page.goto('/en-gb/products/arc-stoneware-mug');
  await expect(page).toHaveTitle('Arc Stoneware Mug · Velorn');
  const canonicals = await page
    .locator('link[rel="canonical"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(canonicals.length).toBeGreaterThan(0);
  expect(canonicals.every((href) => href?.endsWith('/en-gb/products/arc-stoneware-mug'))).toBe(true);
  for (const lang of ['de-DE', 'en-DE', 'en-GB', 'en-US', 'x-default']) {
    await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`).first()).toBeAttached();
  }
  const jsonLd = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').first().textContent()) ?? '{}',
  ) as {
    '@type': string;
    hasVariant: Array<{ offers: { priceCurrency: string; availability: string } }>;
  };
  expect(jsonLd['@type']).toBe('ProductGroup');
  expect(jsonLd.hasVariant.every((variant) => variant.offers.priceCurrency === 'GBP')).toBe(true);
  expect(jsonLd.hasVariant.some((variant) => variant.offers.availability.endsWith('OutOfStock'))).toBe(true);
});

test('cart and checkout are not indexable; sitemap and robots are served', async ({ page, request }) => {
  await page.goto('/en-de/cart');
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();

  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/de-de/products/arc-stoneware-mug');
  expect(sitemap).toContain('hreflang="en-GB"');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /*/cart');
});

test('the revalidation webhook only accepts signed requests', async ({ request }) => {
  const body = JSON.stringify({ handle: 'arc-stoneware-mug' });
  const unsigned = await request.post('/api/revalidate', {
    data: body,
    headers: { 'content-type': 'application/json' },
  });
  expect(unsigned.status()).toBe(401);

  const signature = createHmac('sha256', 'e2e-webhook-secret').update(body).digest('base64');
  const signed = await request.post('/api/revalidate', {
    data: body,
    headers: {
      'content-type': 'application/json',
      'x-shopify-topic': 'products/update',
      'x-shopify-hmac-sha256': signature,
    },
  });
  expect(signed.status()).toBe(200);
  expect(await signed.json()).toEqual({ revalidated: ['products', 'product:arc-stoneware-mug'] });
});
