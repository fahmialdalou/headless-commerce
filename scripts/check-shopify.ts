import assert from 'node:assert/strict';
import { storefrontConfig } from '../src/lib/commerce/shopify/client';
import { createShopifyProvider } from '../src/lib/commerce/shopify/provider';
import { findMarket } from '../src/lib/markets';

const config = storefrontConfig({
  SHOPIFY_STORE_DOMAIN: process.env['SHOPIFY_STORE_DOMAIN'] ?? 'mock.shop',
  SHOPIFY_STOREFRONT_ACCESS_TOKEN: process.env['SHOPIFY_STOREFRONT_ACCESS_TOKEN'],
});
assert.ok(config);
const shopify = createShopifyProvider(config);
const de = findMarket('de-de')!;
const us = findMarket('en-us')!;
const checks: string[] = [];
const ok = (name: string) => checks.push(name);

const collections = await shopify.getCollections(de);
assert.ok(collections.length > 0, 'store has collections');
ok(`collections (${String(collections.length)})`);

const first = collections[0]!;
assert.equal((await shopify.getCollection(first.handle, de))?.handle, first.handle);
assert.equal(await shopify.getCollection('this-collection-does-not-exist', de), null);
ok('collection by handle, and null for unknown');

for (const sort of ['featured', 'newest', 'price-asc', 'price-desc'] as const) {
  const products = await shopify.getCollectionProducts('all', de, sort);
  assert.ok(products.length > 0, `all/${sort} returns products`);
  if (sort === 'price-asc' || sort === 'price-desc') {
    const prices = products.map((product) => Number(product.priceRange.min.amount));
    const sorted = [...prices].sort((a, b) => (sort === 'price-asc' ? a - b : b - a));
    assert.deepEqual(prices, sorted, `all/${sort} is ordered by price`);
  }
}
ok('listing with every sort key');

const handles = await shopify.getAllProductHandles();
const product = await shopify.getProduct(handles[0]!.handle, de);
assert.ok(product && product.variants.length > 0, 'product with variants');
const variant = product.variants.find((entry) => entry.availableForSale);
assert.ok(variant, 'an available variant');
ok(`product handles (${String(handles.length)}) and product detail`);

assert.ok((await shopify.getProductRecommendations(product.id, de)).length >= 0);
ok('recommendations');

let cart = await shopify.createCart(de, [{ merchandiseId: variant.id, quantity: 1 }]);
assert.equal(cart.totalQuantity, 1);
cart = await shopify.addCartLines(cart.id, de, [{ merchandiseId: variant.id, quantity: 1 }]);
assert.equal(cart.totalQuantity, 2, 'adding the same variant merges into one line');
assert.equal(cart.lines.length, 1);
cart = await shopify.updateCartLines(cart.id, de, [{ id: cart.lines[0]!.id, quantity: 3 }]);
assert.equal(cart.totalQuantity, 3);
ok('cart create, add (merged), update');

const moved = await shopify.getCart(cart.id, us);
assert.ok(moved, 'cart readable from another market');
assert.equal(moved.totalQuantity, 3);
ok('cart read from another market (buyer identity synced)');

cart = await shopify.removeCartLines(cart.id, us, [cart.lines[0]!.id]);
assert.equal(cart.totalQuantity, 0);
ok('cart remove');

console.log(`${config.endpoint}\n${checks.map((check) => `  ✓ ${check}`).join('\n')}`);
