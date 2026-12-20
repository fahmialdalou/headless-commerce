import { DEFAULT_MARKET, MARKETS, type Market } from '../markets';

export const SITE_URL = (process.env['NEXT_PUBLIC_SITE_URL'] ?? 'http://localhost:3000').replace(/\/+$/, '');

/** Canonical plus one hreflang alternate per market, so Google can pick the right country and currency. */
export function alternates(path: string, market: Market) {
  return {
    canonical: `/${market.slug}${path}`,
    languages: {
      ...Object.fromEntries(MARKETS.map((entry) => [entry.locale, `/${entry.slug}${path}`])),
      'x-default': `/${DEFAULT_MARKET.slug}${path}`,
    },
  };
}
