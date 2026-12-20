import { expect, test } from '@playwright/test';

test('redirects the bare domain to the visitor’s market', async ({ request }) => {
  const german = await request.get('/', { headers: { 'accept-language': 'de-DE,de;q=0.9' }, maxRedirects: 0 });
  expect(german.status()).toBe(307);
  expect(german.headers()['location']).toBe('/de-de');

  const british = await request.get('/products/arc-stoneware-mug', {
    headers: { 'accept-language': 'en-GB' },
    maxRedirects: 0,
  });
  expect(british.headers()['location']).toBe('/en-gb/products/arc-stoneware-mug');
});

test('browse, add to cart, change quantity and remove @mobile', async ({ page }) => {
  await page.goto('/en-de');
  await page.getByRole('link', { name: 'Shop the collection' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'All products' })).toBeVisible();

  await page.getByRole('link', { name: /Arc Stoneware Mug/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Arc Stoneware Mug' })).toBeVisible();

  await page.getByText('Ash', { exact: true }).click();
  await expect(page.getByText('Colour: Ash')).toBeVisible();
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('status')).toHaveText('Added to your cart.');
  await expect(page.getByText('Colour: Ash')).toBeVisible();
  await expect(page.getByTestId('cart-link')).toContainText('(1)');

  await page.getByTestId('cart-link').click();
  const line = page.getByTestId('cart-line');
  await expect(line).toContainText('Arc Stoneware Mug');
  await expect(line).toContainText('Ash');
  await expect(page.getByTestId('subtotal')).toHaveText('€28.00');

  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(page.getByTestId('subtotal')).toHaveText('€56.00');
  await expect(page.getByTestId('cart-status')).toHaveText('Cart updated.');

  await page.getByRole('button', { name: /Remove/ }).click();
  await expect(page.getByText('Your cart is empty.')).toBeVisible();
});

test('a sold-out variant cannot be added', async ({ page }) => {
  await page.goto('/en-de/products/arc-stoneware-mug');
  await page.getByText('Moss', { exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sold out' })).toBeDisabled();
});

test('switching market keeps the page and changes language and currency', async ({ page }) => {
  await page.goto('/en-gb/products/washed-linen-duvet-cover');
  const price = page.getByTestId('price').filter({ visible: true });
  await expect(price).toContainText('£');

  await page.getByText('en · GB · GBP').click();
  await page.getByRole('link', { name: 'Deutschland · Deutsch · EUR' }).click();
  await expect(page).toHaveURL(/\/de-de\/products\/washed-linen-duvet-cover$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'de-DE');
  await expect(page.getByRole('button', { name: 'In den Warenkorb' })).toBeVisible();
  await expect(price).toContainText('€');
});

test('the cart follows the visitor across markets in the right currency', async ({ page }) => {
  await page.goto('/en-de/products/cedar-smoke-candle');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('status')).toHaveText('Added to your cart.');
  await page.goto('/en-us/cart');
  await expect(page.getByTestId('subtotal')).toContainText('$');
});

test('sorting reorders the grid and works on a direct link', async ({ page }) => {
  await page.goto('/en-de/collections/all?sort=price-asc');
  await expect(page.getByRole('link', { name: 'Price: low to high' })).toHaveAttribute('aria-current', 'true');
  const prices = await page.getByTestId('product-grid').locator('li p.tabular-nums').allTextContents();
  const amounts = prices.map((text) => Number(text.replace(/[^0-9.]/g, '')));
  expect(amounts.length).toBeGreaterThan(5);
  expect(amounts).toEqual([...amounts].sort((a, b) => a - b));
});

test('an unknown product shows the not-found page with noindex', async ({ page }) => {
  await page.goto('/en-de/products/does-not-exist');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
});

test('removing one of several lines announces it and moves focus to the cart heading', async ({ page }) => {
  for (const handle of ['arc-stoneware-mug', 'washed-linen-duvet-cover']) {
    await page.goto(`/en-de/products/${handle}`);
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByRole('status')).toHaveText('Added to your cart.');
  }
  await page.goto('/en-de/cart');
  await expect(page.getByTestId('cart-line')).toHaveCount(2);
  await page.getByRole('button', { name: /^Remove\W+Arc Stoneware Mug$/ }).click();
  await expect(page.getByTestId('cart-line')).toHaveCount(1);
  await expect(page.getByTestId('cart-status')).toHaveText('Item removed from your cart.');
  await expect(page.getByRole('heading', { level: 1, name: 'Cart' })).toBeFocused();
});

test('the market menu closes with Escape and keeps the sort order when switching', async ({ page }) => {
  await page.goto('/en-de/collections/all?sort=price-asc');
  const summary = page.getByText('en · DE · EUR');
  await summary.click();
  const german = page.getByRole('link', { name: 'Deutschland · Deutsch · EUR' });
  await expect(german).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(german).toBeHidden();
  await expect(summary).toBeFocused();

  await summary.click();
  await german.click();
  await expect(page).toHaveURL(/\/de-de\/collections\/all\?sort=price-asc$/);
});

test('a stray file path ends in a 404, not an error', async ({ request }) => {
  const response = await request.get('/favicon.ico');
  expect(response.status()).toBe(404);
});
