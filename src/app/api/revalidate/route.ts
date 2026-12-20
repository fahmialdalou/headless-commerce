import { revalidateTag } from 'next/cache';
import { tagsForWebhook, verifyShopifyHmac } from '@/lib/webhooks';

const MAX_BODY_BYTES = 1_000_000;

export async function POST(request: Request) {
  const secret = process.env['SHOPIFY_WEBHOOK_SECRET'] ?? '';
  if (!secret) return Response.json({ error: 'Webhook secret not configured' }, { status: 503 });

  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_BODY_BYTES) return Response.json({ error: 'Payload too large' }, { status: 413 });

  const rawBody = await request.text();
  if (!verifyShopifyHmac(rawBody, request.headers.get('x-shopify-hmac-sha256'), secret)) {
    return Response.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let payload: unknown = null;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const tags = tagsForWebhook(request.headers.get('x-shopify-topic'), payload);
  for (const tag of tags) revalidateTag(tag, 'max');
  return Response.json({ revalidated: tags });
}
