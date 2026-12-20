import { createShopifyProvider } from '../src/lib/commerce/shopify/provider';
import { storefrontConfig } from '../src/lib/commerce/shopify/client';
import { MARKETS } from '../src/lib/markets';
const p = createShopifyProvider(
  storefrontConfig({
    SHOPIFY_STORE_DOMAIN: process.env['SHOPIFY_STORE_DOMAIN'] ?? 'mock.shop',
    SHOPIFY_STOREFRONT_ACCESS_TOKEN: process.env['SHOPIFY_STOREFRONT_ACCESS_TOKEN'],
  })!,
);
const m = MARKETS[1];
const cols = await p.getCollections(m);
console.log(
  'collections',
  cols.length,
  cols.slice(0, 3).map((c) => c.handle),
);
for (const s of ['featured', 'newest', 'price-asc', 'price-desc'] as const) {
  const all = await p.getCollectionProducts('all', m, s);
  console.log('all', s, all.length, all[0]?.priceRange.min);
}
const c0 = await p.getCollectionProducts(cols[0]!.handle, m, 'price-desc');
console.log('col products', c0.length);
const handles = await p.getAllProductHandles();
console.log('handles', handles.length);
const prod = await p.getProduct(handles[0]!.handle, m);
console.log('product', prod?.title, prod?.variants.length, prod?.options, prod?.images.length);
const rec = await p.getProductRecommendations(prod!.id, m);
console.log('recs', rec.length);
const v = prod!.variants.find((x) => x.availableForSale)!;
const cart = await p.createCart(m, [{ merchandiseId: v.id, quantity: 2 }]);
console.log('cart', cart.totalQuantity, cart.cost.totalAmount, cart.checkoutUrl.slice(0, 40));
const cart2 = await p.updateCartLines(cart.id, m, [{ id: cart.lines[0]!.id, quantity: 3 }]);
console.log('updated', cart2.totalQuantity);
const cart3 = await p.removeCartLines(cart.id, m, [cart.lines[0]!.id]);
console.log('removed', cart3.totalQuantity);
const again = await p.getCart(cart.id, m);
console.log('get', again?.totalQuantity);
