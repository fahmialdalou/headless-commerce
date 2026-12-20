import { createHmac, timingSafeEqual } from 'node:crypto';

/** Shopify signs the raw body bytes with the app's client secret: base64(HMAC-SHA256(body)). */
export function verifyShopifyHmac(rawBody: Buffer | string, signature: string | null, secret: string): boolean {
  if (!signature || !secret) return false;
  const expected = createHmac('sha256', secret).update(rawBody).digest();
  const received = Buffer.from(signature, 'base64');
  return received.length === expected.length && timingSafeEqual(received, expected);
}

const PRODUCT_TOPICS = new Set(['products/create', 'products/update', 'products/delete']);
const COLLECTION_TOPICS = new Set(['collections/create', 'collections/update', 'collections/delete']);

/** Maps a webhook to the cache tags it invalidates. Unknown topics invalidate nothing. */
export function tagsForWebhook(topic: string | null, payload: unknown): string[] {
  const handle =
    typeof payload === 'object' && payload !== null && 'handle' in payload && typeof payload.handle === 'string'
      ? payload.handle
      : null;
  if (topic && PRODUCT_TOPICS.has(topic)) return ['products', ...(handle ? [`product:${handle}`] : [])];
  if (topic && COLLECTION_TOPICS.has(topic)) return ['collections', ...(handle ? [`collection:${handle}`] : [])];
  if (topic === 'inventory_levels/update') return ['products'];
  return [];
}
