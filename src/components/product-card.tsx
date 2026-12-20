import Image from 'next/image';
import Link from 'next/link';
import type { ProductSummary } from '@/lib/commerce/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Market } from '@/lib/markets';
import { formatMoney } from '@/lib/money';

export function ProductCard({
  product,
  market,
  dictionary,
  eager = false,
}: {
  product: ProductSummary;
  market: Market;
  dictionary: Dictionary;
  eager?: boolean;
}) {
  const { min, max } = product.priceRange;
  const price = formatMoney(min, market.locale);
  return (
    <li className="group">
      <Link href={`/${market.slug}/products/${product.handle}`} className="block">
        <div className="bg-sand relative aspect-[4/5] overflow-hidden">
          <Image
            src={product.featuredImage.url}
            alt={product.featuredImage.altText}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            loading={eager ? 'eager' : 'lazy'}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
          {!product.availableForSale && (
            <span className="bg-paper absolute top-3 left-3 px-2 py-1 text-xs tracking-wide uppercase">
              {dictionary.product.soldOut}
            </span>
          )}
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <h3 className="font-serif text-lg leading-snug">{product.title}</h3>
          <p className="text-ink/70 shrink-0 text-sm tabular-nums">
            {min.amount === max.amount ? price : `${dictionary.product.from} ${price}`}
          </p>
        </div>
        <p className="text-ink/70 text-sm">{product.productType}</p>
      </Link>
    </li>
  );
}
