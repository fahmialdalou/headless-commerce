import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { config, proxy } from '@/proxy';

const request = (path: string, headers: Record<string, string> = {}) =>
  new NextRequest(new URL(path, 'https://velorn.example'), { headers });

describe('proxy', () => {
  it('redirects to the negotiated market and keeps the path and query', () => {
    const response = proxy(request('/products/mug?ref=mail', { 'accept-language': 'en-GB' }));
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('https://velorn.example/en-gb/products/mug?ref=mail');
    expect(response.headers.get('vary')).toBe('Accept-Language, Cookie');
  });

  it('prefers an earlier explicit choice over geo and language', () => {
    const response = proxy(
      request('/', { cookie: 'market=en-us', 'accept-language': 'de-DE', 'x-vercel-ip-country': 'DE' }),
    );
    expect(response.headers.get('location')).toBe('https://velorn.example/en-us');
  });

  it('ignores a forged market cookie', () => {
    const response = proxy(request('/', { cookie: 'market=evil.example', 'accept-language': 'de-DE' }));
    expect(response.headers.get('location')).toBe('https://velorn.example/de-de');
  });

  it('passes market paths through and remembers the market', () => {
    const response = proxy(request('/de-de/cart'));
    expect(response.headers.get('location')).toBeNull();
    expect(response.cookies.get('market')?.value).toBe('de-de');
    expect(proxy(request('/de-de', { cookie: 'market=de-de' })).cookies.get('market')).toBeUndefined();
  });

  it('only skips real asset prefixes, so stray files land under a market and 404 there', () => {
    const [matcher] = config.matcher;
    const pattern = new RegExp(`^${matcher!}$`);
    for (const path of [
      '/api/revalidate',
      '/_next/static/x.js',
      '/images/products/a.webp',
      '/sitemap.xml',
      '/robots.txt',
      '/icon.svg',
    ]) {
      expect(pattern.test(path), path).toBe(false);
    }
    for (const path of ['/', '/favicon.ico', '/apifoo', '/imagesx', '/products/mug']) {
      expect(pattern.test(path), path).toBe(true);
    }
  });
});
