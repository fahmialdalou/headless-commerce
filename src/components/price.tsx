import { formatMoney, type Money } from '@/lib/money';

export function Price({
  money,
  locale,
  compareAt,
  labels,
  className,
}: {
  money: Money;
  locale: string;
  compareAt?: Money | null;
  labels?: { regular: string; sale: string };
  className?: string;
}) {
  const onSale = compareAt && Number(compareAt.amount) > Number(money.amount);
  if (!onSale) return <span className={className}>{formatMoney(money, locale)}</span>;
  return (
    <span className={className}>
      <span className="sr-only">{labels?.sale} </span>
      <span className="text-clay">{formatMoney(money, locale)}</span>{' '}
      <span className="sr-only">{labels?.regular} </span>
      <s className="text-ink/70">{formatMoney(compareAt, locale)}</s>
    </span>
  );
}
