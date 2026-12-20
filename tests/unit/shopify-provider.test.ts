import { describe, expect, it, vi } from 'vitest';
import { STOREFRONT_API_VERSION, storefrontConfig, StorefrontError } from '@/lib/commerce/shopify/client';
import { createShopifyProvider } from '@/lib/commerce/shopify/provider';
import { findMarket } from '@/lib/markets';

const de = findMarket('de-de')!;
const money = (amount: string) => ({ amount, currencyCode: 'EUR' });
const card = {
  id: 'gid://shopify/Product/1',
  handle: 'mug',
  title: 'Becher',
  productType: 'Becher',
  availableForSale: true,
  featuredImage: null,
  priceRange: { minVariantPrice: money('28.0'), maxVariantPrice: money('32.0') },
};

function fakeFetch(...bodies: unknown[]) {
  const calls: Array<{
    url: string;
    headers: Record<string, string>;
    body: { query: string; variables: Record<string, unknown> };
  }> = [];
  const impl = vi.fn((url: string, init: RequestInit & { body: string }) => {
    calls.push({
      url,
      headers: init.headers as Record<string, string>,
      body: JSON.parse(init.body) as { query: string; variables: Record<string, unknown> },
    });
    const body = bodies[Math.min(calls.length - 1, bodies.length - 1)];
    return Promise.resolve(
      body instanceof Response
        ? body
        : new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } }),
    );
  });
  return { impl: impl as unknown as typeof fetch, calls };
}

const config = storefrontConfig({
  SHOPIFY_STORE_DOMAIN: 'https://velorn.myshopify.com/',
  SHOPIFY_STOREFRONT_ACCESS_TOKEN: 'tok',
})!;

describe('storefrontConfig', () => {
  it('normalises the domain into a versioned endpoint and makes the token optional', () => {
    expect(config.endpoint).toBe(`https://velorn.myshopify.com/api/${STOREFRONT_API_VERSION}/graphql.json`);
    expect(storefrontConfig({ SHOPIFY_STORE_DOMAIN: 'mock.shop' })?.token).toBeUndefined();
    expect(storefrontConfig({})).toBeNull();
  });
});

describe('Shopify provider', () => {
  it('sends the market as @inContext variables and the token header', async () => {
    const { impl, calls } = fakeFetch({ data: { collection: { products: { nodes: [card] } } } });
    const products = await createShopifyProvider(config, impl).getCollectionProducts('ceramics', de, 'price-desc');
    expect(calls[0]?.headers['X-Shopify-Storefront-Access-Token']).toBe('tok');
    expect(calls[0]?.body.variables).toMatchObject({
      handle: 'ceramics',
      country: 'DE',
      language: 'DE',
      sortKey: 'PRICE',
      reverse: true,
    });
    expect(calls[0]?.body.query).toContain('@inContext(country: $country, language: $language)');
    expect(products[0]?.priceRange).toEqual({ min: money('28.0'), max: money('32.0') });
    expect(products[0]?.featuredImage.url).toBe('/images/placeholder.webp');
  });

  it('uses product-level sort keys for the "all" listing', async () => {
    const { impl, calls } = fakeFetch({ data: { products: { nodes: [] } } });
    await createShopifyProvider(config, impl).getCollectionProducts('all', de, 'newest');
    expect(calls[0]?.body.variables).toMatchObject({ sortKey: 'CREATED_AT', reverse: true });
  });

  it('pages through every product handle', async () => {
    const { impl, calls } = fakeFetch(
      {
        data: {
          products: { pageInfo: { hasNextPage: true, endCursor: 'c1' }, nodes: [{ handle: 'a', updatedAt: 'x' }] },
        },
      },
      {
        data: {
          products: { pageInfo: { hasNextPage: false, endCursor: null }, nodes: [{ handle: 'b', updatedAt: 'y' }] },
        },
      },
    );
    const handles = await createShopifyProvider(config, impl).getAllProductHandles();
    expect(handles.map((entry) => entry.handle)).toEqual(['a', 'b']);
    expect(calls[1]?.body.variables).toEqual({ after: 'c1' });
  });

  it('surfaces GraphQL errors, HTTP errors and cart user errors', async () => {
    const graphql = fakeFetch({ errors: [{ message: 'Field x does not exist' }] });
    await expect(createShopifyProvider(config, graphql.impl).getProduct('mug', de)).rejects.toThrow(StorefrontError);

    const http = fakeFetch(new Response('nope', { status: 502 }));
    await expect(createShopifyProvider(config, http.impl).getProduct('mug', de)).rejects.toThrow('502');

    const user = fakeFetch({
      data: { cartLinesAdd: { cart: null, userErrors: [{ code: 'INVALID', message: 'Variant is sold out' }] } },
    });
    await expect(
      createShopifyProvider(config, user.impl).addCartLines('c', de, [{ merchandiseId: 'v', quantity: 1 }]),
    ).rejects.toThrow('Variant is sold out');
  });

  it('creates carts with the buyer country so Shopify applies market pricing', async () => {
    const cart = {
      id: 'gid://shopify/Cart/1',
      checkoutUrl: 'https://velorn.myshopify.com/cart/c/1',
      totalQuantity: 0,
      cost: { subtotalAmount: money('0.0'), totalAmount: money('0.0') },
      lines: { nodes: [] },
    };
    const { impl, calls } = fakeFetch({ data: { cartCreate: { cart, userErrors: [] } } });
    const created = await createShopifyProvider(config, impl).createCart(de, [{ merchandiseId: 'v', quantity: 1 }]);
    expect(calls[0]?.body.variables['input']).toEqual({
      lines: [{ merchandiseId: 'v', quantity: 1 }],
      buyerIdentity: { countryCode: 'DE' },
    });
    expect(created.checkoutUrl).toContain('/cart/c/1');
  });
});

describe('Shopify cart across markets', () => {
  const cart = (countryCode: string, currency: string) => ({
    id: 'gid://shopify/Cart/1',
    checkoutUrl: 'https://velorn.myshopify.com/cart/c/1',
    totalQuantity: 1,
    buyerIdentity: { countryCode },
    cost: {
      subtotalAmount: { amount: '28.0', currencyCode: currency },
      totalAmount: { amount: '28.0', currencyCode: currency },
    },
    lines: { nodes: [] },
  });
  const gb = findMarket('en-gb')!;

  it('moves the cart to the new country, because @inContext alone does not re-price it', async () => {
    const { impl, calls } = fakeFetch(
      { data: { cart: cart('DE', 'EUR') } },
      { data: { cartBuyerIdentityUpdate: { cart: cart('GB', 'GBP'), userErrors: [] } } },
    );
    const result = await createShopifyProvider(config, impl).getCart('gid://shopify/Cart/1', gb);
    expect(calls[1]?.body.query).toContain('cartBuyerIdentityUpdate');
    expect(calls[1]?.body.variables).toMatchObject({ buyerIdentity: { countryCode: 'GB' }, country: 'GB' });
    expect(result?.cost.totalAmount.currencyCode).toBe('GBP');
  });

  it('does not write when the country already matches', async () => {
    const { impl, calls } = fakeFetch({ data: { cart: cart('GB', 'GBP') } });
    await createShopifyProvider(config, impl).getCart('gid://shopify/Cart/1', gb);
    expect(calls).toHaveLength(1);
  });

  it('looks a collection up by handle instead of scanning a list', async () => {
    const { impl, calls } = fakeFetch({ data: { collection: null } });
    expect(await createShopifyProvider(config, impl).getCollection('nope', gb)).toBeNull();
    expect(calls[0]?.body.variables).toMatchObject({ handle: 'nope' });
  });
});
