/** ISO 4217 code. A connected store may return any currency, not only the ones our markets use. */
export type Money = { amount: string; currencyCode: string };

/** Shopify returns amounts as decimal strings; keep them as strings until formatting to avoid float drift. */
export function formatMoney(money: Money, locale: string): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: money.currencyCode }).format(
    Number(money.amount),
  );
}

export function multiply(money: Money, quantity: number): Money {
  const cents = Math.round(Number(money.amount) * 100) * quantity;
  return { amount: (cents / 100).toFixed(2), currencyCode: money.currencyCode };
}

export function sum(items: Money[], currencyCode: string): Money {
  const cents = items.reduce((total, item) => {
    if (item.currencyCode !== currencyCode) throw new Error(`Cannot add ${item.currencyCode} to ${currencyCode}`);
    return total + Math.round(Number(item.amount) * 100);
  }, 0);
  return { amount: (cents / 100).toFixed(2), currencyCode };
}
