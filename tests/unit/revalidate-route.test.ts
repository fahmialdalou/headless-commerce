import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const revalidateTag = vi.fn();
vi.mock('next/cache', () => ({ revalidateTag }));
const { POST } = await import('@/app/api/revalidate/route');

const secret = ['route', 'secret'].join('-');
const sign = (body: string) => createHmac('sha256', secret).update(body).digest('base64');

function post(body: BodyInit, headers: Record<string, string> = {}) {
  return POST(
    new Request('http://localhost/api/revalidate', { method: 'POST', body, headers, duplex: 'half' } as RequestInit),
  );
}

describe('POST /api/revalidate', () => {
  beforeEach(() => {
    vi.stubEnv('SHOPIFY_WEBHOOK_SECRET', secret);
    revalidateTag.mockClear();
  });
  afterEach(() => vi.unstubAllEnvs());

  it('revalidates the mapped tags with the max profile', async () => {
    const body = JSON.stringify({ handle: 'mug' });
    const response = await post(body, { 'x-shopify-hmac-sha256': sign(body), 'x-shopify-topic': 'products/update' });
    expect(response.status).toBe(200);
    expect(revalidateTag.mock.calls).toEqual([
      ['products', 'max'],
      ['product:mug', 'max'],
    ]);
  });

  it('answers 503 when no secret is configured, so the misconfiguration is visible', async () => {
    vi.stubEnv('SHOPIFY_WEBHOOK_SECRET', '');
    expect((await post('{}')).status).toBe(503);
  });

  it('rejects bad signatures and invalid JSON without revalidating', async () => {
    expect((await post('{}', { 'x-shopify-hmac-sha256': sign('{"x":1}') })).status).toBe(401);
    expect((await post('not json', { 'x-shopify-hmac-sha256': sign('not json') })).status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('enforces the size limit on streamed bodies without a Content-Length', async () => {
    const chunk = new Uint8Array(256 * 1024);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        for (let index = 0; index < 5; index++) controller.enqueue(chunk);
        controller.close();
      },
    });
    expect((await post(stream)).status).toBe(413);
  });
});
