import { revalidateTag } from 'next/cache';
import { tagsForWebhook, verifyShopifyHmac } from '@/lib/webhooks';

const MAX_BODY_BYTES = 1_000_000;

/** Reads at most `limit` bytes. A missing or false Content-Length (chunked uploads) cannot bypass the limit. */
async function readLimited(request: Request, limit: number): Promise<Buffer | null> {
  if (Number(request.headers.get('content-length') ?? 0) > limit) return null;
  if (!request.body) return Buffer.alloc(0);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

export async function POST(request: Request) {
  const secret = process.env['SHOPIFY_WEBHOOK_SECRET'] ?? '';
  if (!secret) return Response.json({ error: 'Webhook secret not configured' }, { status: 503 });

  const rawBody = await readLimited(request, MAX_BODY_BYTES);
  if (!rawBody) return Response.json({ error: 'Payload too large' }, { status: 413 });
  if (!verifyShopifyHmac(rawBody, request.headers.get('x-shopify-hmac-sha256'), secret)) {
    return Response.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody.toString('utf8'));
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const tags = tagsForWebhook(request.headers.get('x-shopify-topic'), payload);
  for (const tag of tags) revalidateTag(tag, 'max');
  return Response.json({ revalidated: tags });
}
