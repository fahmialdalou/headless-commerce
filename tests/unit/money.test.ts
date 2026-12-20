import { describe, expect, it } from 'vitest';
import { formatMoney as format, multiply, sum, type Money } from '@/lib/money';

const formatMoney = (money: Money, locale: string) => format(money, locale).replace(/\u00a0/g, ' ');

describe('money', () => {
  it('formats with the market locale, not the currency', () => {
    expect(formatMoney({ amount: '1234.5', currencyCode: 'EUR' }, 'de-DE')).toBe('1.234,50 €');
    expect(formatMoney({ amount: '1234.5', currencyCode: 'EUR' }, 'en-DE')).toBe('€1,234.50');
    expect(formatMoney({ amount: '24', currencyCode: 'GBP' }, 'en-GB')).toBe('£24.00');
  });

  it('multiplies and sums in cents to avoid float drift', () => {
    expect(multiply({ amount: '0.10', currencyCode: 'EUR' }, 3)).toEqual({ amount: '0.30', currencyCode: 'EUR' });
    expect(
      sum(
        [
          { amount: '0.10', currencyCode: 'EUR' },
          { amount: '0.20', currencyCode: 'EUR' },
        ],
        'EUR',
      ),
    ).toEqual({ amount: '0.30', currencyCode: 'EUR' });
  });

  it('refuses to add different currencies', () => {
    expect(() => sum([{ amount: '1', currencyCode: 'GBP' }], 'EUR')).toThrow(/GBP/);
  });
});
