import { expect, test, type Page } from '@playwright/test';

async function watchViolations(page: Page): Promise<string[]> {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });
  await page.exposeFunction('reportCspViolation', (text: string) => violations.push(text));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      void (window as unknown as { reportCspViolation: (text: string) => Promise<void> }).reportCspViolation(
        `${event.violatedDirective} blocked ${event.blockedURI}`,
      );
    });
  });
  return violations;
}

test('sends a Content Security Policy that blocks framing, plugins and foreign hosts', async ({ request }) => {
  const response = await request.get('/en-de');
  const policy = response.headers()['content-security-policy'] ?? '';
  for (const directive of [
    "default-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "connect-src 'self'",
  ]) {
    expect(policy).toContain(directive);
  }
  expect(policy).not.toContain('unsafe-eval');
});

test('the whole shopping flow runs without a CSP violation @mobile', async ({ page }) => {
  const violations = await watchViolations(page);

  await page.goto('/en-de');
  await page.getByRole('link', { name: 'Shop the collection' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'All products' })).toBeVisible();
  await page.getByRole('link', { name: /Arc Stoneware Mug/ }).click();
  await expect(page.locator('img').first()).toBeVisible();
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('status')).toHaveText('Added to your cart.');
  await page.getByTestId('cart-link').click();
  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(page.getByTestId('cart-status')).toHaveText('Cart updated.');
  await page.getByRole('link', { name: /checkout/i }).click();
  await expect(page).toHaveURL(/\/checkout\/demo$/);
  await page.goto('/de-de/collections/ceramics');
  await page.goto('/en-de/does-not-exist');

  expect(violations).toEqual([]);
});
