import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function audit(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.length} node(s)`)).toEqual([]);
}

for (const path of [
  '/en-de',
  '/de-de/collections/ceramics',
  '/en-gb/products/washed-linen-duvet-cover',
  '/en-de/checkout/demo',
]) {
  test(`no WCAG 2.2 AA violations on ${path} @mobile`, async ({ page }) => {
    await page.goto(path);
    await audit(page);
  });
}

test('no violations on a filled cart', async ({ page }) => {
  await page.goto('/en-de/products/linen-napkins');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('status')).toHaveText('Added to your cart.');
  await page.goto('/en-de/cart');
  await expect(page.getByTestId('cart-line')).toBeVisible();
  await audit(page);
});

test('the skip link moves focus to the main content', async ({ page }) => {
  await page.goto('/en-de');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});
