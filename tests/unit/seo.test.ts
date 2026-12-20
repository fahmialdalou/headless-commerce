import { describe, expect, it } from 'vitest';
import { findMarket } from '@/lib/markets';
import { alternates } from '@/lib/seo/metadata';
import { getDictionary } from '@/lib/i18n/dictionaries';

describe('alternates', () => {
  it('lists every market plus x-default and a self-referencing canonical', () => {
    const result = alternates('/products/mug', findMarket('en-gb')!);
    expect(result.canonical).toBe('/en-gb/products/mug');
    expect(result.languages).toEqual({
      'de-DE': '/de-de/products/mug',
      'en-DE': '/en-de/products/mug',
      'en-GB': '/en-gb/products/mug',
      'en-US': '/en-us/products/mug',
      'x-default': '/en-de/products/mug',
    });
  });
});

describe('dictionaries', () => {
  it('German has every English key', () => {
    const keys = (value: object, prefix = ''): string[] =>
      Object.entries(value).flatMap(([key, entry]) =>
        typeof entry === 'object' && entry !== null ? keys(entry as object, `${prefix}${key}.`) : [`${prefix}${key}`],
      );
    expect(keys(getDictionary('de'))).toEqual(keys(getDictionary('en')));
  });
});
