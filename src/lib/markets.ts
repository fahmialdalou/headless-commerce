export type Language = 'en' | 'de';
export type CurrencyCode = 'EUR' | 'GBP' | 'USD';

export type Market = {
  /** URL segment, e.g. `de-de`. Language first, then country, as in hreflang. */
  slug: string;
  language: Language;
  /** ISO 3166-1 alpha-2, passed to Shopify's @inContext(country:). */
  country: 'DE' | 'GB' | 'US';
  currency: CurrencyCode;
  /** BCP 47 tag for Intl and <html lang>. */
  locale: string;
  label: string;
};

export const MARKETS = [
  {
    slug: 'de-de',
    language: 'de',
    country: 'DE',
    currency: 'EUR',
    locale: 'de-DE',
    label: 'Deutschland · Deutsch · EUR',
  },
  { slug: 'en-de', language: 'en', country: 'DE', currency: 'EUR', locale: 'en-DE', label: 'Germany · English · EUR' },
  {
    slug: 'en-gb',
    language: 'en',
    country: 'GB',
    currency: 'GBP',
    locale: 'en-GB',
    label: 'United Kingdom · English · GBP',
  },
  {
    slug: 'en-us',
    language: 'en',
    country: 'US',
    currency: 'USD',
    locale: 'en-US',
    label: 'United States · English · USD',
  },
] as const satisfies readonly Market[];

export type MarketSlug = (typeof MARKETS)[number]['slug'];

export const DEFAULT_MARKET: Market = MARKETS[1];

export function findMarket(slug: string): Market | undefined {
  return MARKETS.find((market) => market.slug === slug);
}

/** Picks a market from the visitor's country (CDN geo header) and Accept-Language. */
export function negotiateMarket(acceptLanguage: string | null, country: string | null): Market {
  const languages = (acceptLanguage ?? '')
    .split(',')
    .map((part) => {
      const [tag = '', ...params] = part.trim().split(';');
      const q = params.find((param) => param.trim().startsWith('q='));
      return { tag: tag.toLowerCase(), q: q ? Number(q.trim().slice(2)) : 1 };
    })
    .filter((entry) => entry.tag && !Number.isNaN(entry.q))
    .sort((a, b) => b.q - a.q);
  const preferred: Language = languages
    .find((entry) => entry.tag.startsWith('de') || entry.tag.startsWith('en'))
    ?.tag.startsWith('de')
    ? 'de'
    : 'en';
  const regionFromLanguage = languages[0]?.tag.split('-')[1]?.toUpperCase();
  const countryCode = (country ?? regionFromLanguage ?? '').toUpperCase();

  const candidates = MARKETS.filter((market) => market.country === countryCode);
  return (
    candidates.find((market) => market.language === preferred) ??
    candidates[0] ??
    (preferred === 'de' ? MARKETS[0] : DEFAULT_MARKET)
  );
}

/** EU and UK consumer prices are shown including VAT; US prices are shown before sales tax. */
export const pricesIncludeTax = (market: Market) => market.country !== 'US';
