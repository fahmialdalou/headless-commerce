import { describe, expect, it } from 'vitest';
import { findMarket, negotiateMarket } from '@/lib/markets';

describe('negotiateMarket', () => {
  it('uses the CDN country header first and the language to pick within it', () => {
    expect(negotiateMarket('de-DE,de;q=0.9,en;q=0.8', 'DE').slug).toBe('de-de');
    expect(negotiateMarket('en-US,en;q=0.9', 'DE').slug).toBe('en-de');
    expect(negotiateMarket('de-DE', 'GB').slug).toBe('en-gb');
  });

  it('falls back to the region in Accept-Language when there is no country header', () => {
    expect(negotiateMarket('en-GB,en;q=0.9', null).slug).toBe('en-gb');
    expect(negotiateMarket('en-US', null).slug).toBe('en-us');
  });

  it('respects q-values rather than header order', () => {
    expect(negotiateMarket('en;q=0.4,de;q=0.9', 'DE').slug).toBe('de-de');
  });

  it('defaults to German for German speakers elsewhere and to English in Germany otherwise', () => {
    expect(negotiateMarket('de-AT,de;q=0.9', 'AT').slug).toBe('de-de');
    expect(negotiateMarket('fr-FR', 'FR').slug).toBe('en-de');
    expect(negotiateMarket(null, null).slug).toBe('en-de');
    expect(negotiateMarket('garbage;;;q=x', null).slug).toBe('en-de');
  });

  it('finds only known markets', () => {
    expect(findMarket('en-gb')?.currency).toBe('GBP');
    expect(findMarket('EN-GB')).toBeUndefined();
    expect(findMarket('fr-fr')).toBeUndefined();
  });
});
