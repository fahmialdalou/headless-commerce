import { describe, expect, it } from 'vitest';
import { PRODUCTS } from '@/lib/commerce/demo/catalog';
import { decodeCart, demoProvider, encodeCart, MAX_LINE_QUANTITY } from '@/lib/commerce/demo/provider';
import { findMarket } from '@/lib/markets';

const de = findMarket('de-de')!;
const gb = findMarket('en-gb')!;
const mug = PRODUCTS.find((product) => product.handle === 'arc-stoneware-mug')!;
const [chalk, , moss] = mug.variants;

describe('demo catalog', () => {
  it('serves per-market price lists and translated text', async () => {
    const german = await demoProvider.getProduct('arc-stoneware-mug', de);
    const british = await demoProvider.getProduct('arc-stoneware-mug', gb);
    expect(german?.title).toBe('Arc Steinzeugbecher');
    expect(german?.variants[0]?.price).toEqual({ amount: chalk!.price.EUR, currencyCode: 'EUR' });
    expect(german?.options[0]?.name).toBe('Farbe');
    expect(british?.title).toBe('Arc Stoneware Mug');
    expect(british?.variants[0]?.price.currencyCode).toBe('GBP');
  });

  it('sorts by price within the market currency', async () => {
    const products = await demoProvider.getCollectionProducts('all', gb, 'price-asc');
    const amounts = products.map((product) => Number(product.priceRange.min.amount));
    expect(amounts).toEqual([...amounts].sort((a, b) => a - b));
    expect(products).toHaveLength(PRODUCTS.length);
  });

  it('recommends products from the same collection first', async () => {
    const recommendations = await demoProvider.getProductRecommendations('demo/arc-stoneware-mug', de);
    expect(recommendations.map((product) => product.handle)).not.toContain('arc-stoneware-mug');
    expect(recommendations).toHaveLength(4);
    const firstHandle = recommendations[0]!.handle;
    expect(PRODUCTS.find((product) => product.handle === firstHandle)?.collection).toBe('ceramics');
  });

  it('returns null for unknown handles', async () => {
    expect(await demoProvider.getProduct('nope', de)).toBeNull();
    expect(await demoProvider.getCollection('nope', de)).toBeNull();
  });
});

describe('demo cart', () => {
  it('round-trips through the cart id and recomputes totals per market', async () => {
    const cart = await demoProvider.createCart(de, [{ merchandiseId: chalk!.id, quantity: 2 }]);
    expect(cart.totalQuantity).toBe(2);
    expect(cart.cost.totalAmount).toEqual({ amount: (Number(chalk!.price.EUR) * 2).toFixed(2), currencyCode: 'EUR' });
    const inPounds = await demoProvider.getCart(cart.id, gb);
    expect(inPounds?.cost.totalAmount.currencyCode).toBe('GBP');
  });

  it('merges repeated adds and caps the quantity', async () => {
    let cart = await demoProvider.createCart(de, [{ merchandiseId: chalk!.id, quantity: 15 }]);
    cart = await demoProvider.addCartLines(cart.id, de, [{ merchandiseId: chalk!.id, quantity: 15 }]);
    expect(cart.lines).toHaveLength(1);
    expect(cart.totalQuantity).toBe(MAX_LINE_QUANTITY);
  });

  it('rejects sold-out and unknown variants', async () => {
    await expect(demoProvider.createCart(de, [{ merchandiseId: moss!.id, quantity: 1 }])).rejects.toThrow(/sold out/);
    await expect(demoProvider.createCart(de, [{ merchandiseId: 'x', quantity: 1 }])).rejects.toThrow(/Unknown/);
  });

  it('updates and removes lines', async () => {
    const cart = await demoProvider.createCart(de, [{ merchandiseId: chalk!.id, quantity: 1 }]);
    const updated = await demoProvider.updateCartLines(cart.id, de, [{ id: chalk!.id, quantity: 3 }]);
    expect(updated.totalQuantity).toBe(3);
    const emptied = await demoProvider.updateCartLines(updated.id, de, [{ id: chalk!.id, quantity: 0 }]);
    expect(emptied.lines).toHaveLength(0);
    const removed = await demoProvider.removeCartLines(updated.id, de, [chalk!.id]);
    expect(removed.totalQuantity).toBe(0);
  });

  it('treats a tampered cookie as untrusted input', () => {
    expect(decodeCart('not-a-demo-cart')).toBeNull();
    expect(decodeCart('demo-cart:%%%')).toBeNull();
    const forged = encodeCart([
      [chalk!.id, 999],
      [chalk!.id, -4],
      ['unknown-variant', 1],
    ]);
    expect(decodeCart(forged)).toEqual([[chalk!.id, MAX_LINE_QUANTITY]]);
    expect(decodeCart(`demo-cart:${Buffer.from('{"a":1}').toString('base64url')}`)).toBeNull();
  });
});

describe('demo cart errors are async', () => {
  it('rejects instead of throwing when adding a sold-out variant to an existing cart', async () => {
    const cart = await demoProvider.createCart(de, [{ merchandiseId: chalk!.id, quantity: 1 }]);
    const result = demoProvider.addCartLines(cart.id, de, [{ merchandiseId: moss!.id, quantity: 1 }]);
    await expect(result).rejects.toThrow(/sold out/);
  });
});

describe('forged demo cart cookies', () => {
  it('merges duplicate lines, keeps the cap and drops sold-out variants', () => {
    const forged = encodeCart([
      [chalk!.id, 20],
      [chalk!.id, 20],
      [moss!.id, 1],
    ]);
    expect(decodeCart(forged)).toEqual([[chalk!.id, MAX_LINE_QUANTITY]]);
  });
});
