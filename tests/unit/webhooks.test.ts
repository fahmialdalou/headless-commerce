import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { tagsForWebhook, verifyShopifyHmac } from '@/lib/webhooks';

const secret = ['test', 'secret'].join('-');
const sign = (body: string, key = secret) => createHmac('sha256', key).update(body).digest('base64');

describe('verifyShopifyHmac', () => {
  const body = JSON.stringify({ handle: 'arc-stoneware-mug' });

  it('accepts a correct signature', () => {
    expect(verifyShopifyHmac(body, sign(body), secret)).toBe(true);
  });

  it('rejects a wrong key, a changed body, a missing header and a missing secret', () => {
    expect(verifyShopifyHmac(body, sign(body, 'other'), secret)).toBe(false);
    expect(verifyShopifyHmac(`${body} `, sign(body), secret)).toBe(false);
    expect(verifyShopifyHmac(body, null, secret)).toBe(false);
    expect(verifyShopifyHmac(body, sign(body), '')).toBe(false);
    expect(verifyShopifyHmac(body, 'c2hvcnQ=', secret)).toBe(false);
  });
});

describe('tagsForWebhook', () => {
  it('maps product and collection topics to the tags the data layer uses', () => {
    expect(tagsForWebhook('products/update', { handle: 'mug' })).toEqual(['products', 'product:mug']);
    expect(tagsForWebhook('collections/delete', { id: 1 })).toEqual(['collections']);
    expect(tagsForWebhook('inventory_levels/update', {})).toEqual(['products']);
  });

  it('ignores unknown topics and odd payloads', () => {
    expect(tagsForWebhook('orders/create', { handle: 'x' })).toEqual([]);
    expect(tagsForWebhook(null, null)).toEqual([]);
    expect(tagsForWebhook('products/update', { handle: 42 })).toEqual(['products']);
  });
});
