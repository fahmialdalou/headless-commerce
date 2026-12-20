import Image from 'next/image';
import Link from 'next/link';
import { updateCartLine } from '@/lib/cart/actions';
import type { CartLine as Line } from '@/lib/commerce/types';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { Market } from '@/lib/markets';
import { formatMoney } from '@/lib/money';

function QuantityButton({
  line,
  market,
  quantity,
  label,
  children,
}: {
  line: Line;
  market: Market;
  quantity: number;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <form action={updateCartLine}>
      <input type="hidden" name="market" value={market.slug} />
      <input type="hidden" name="lineId" value={line.id} />
      <input type="hidden" name="quantity" value={quantity} />
      <button
        type="submit"
        aria-label={label}
        disabled={quantity > 20}
        className="hover:bg-sand h-10 w-10 text-lg disabled:opacity-30"
      >
        {children}
      </button>
    </form>
  );
}

export function CartLine({ line, market, dictionary }: { line: Line; market: Market; dictionary: Dictionary }) {
  const { product } = line.merchandise;
  const options = line.merchandise.selectedOptions.filter((option) => option.value !== 'Default Title');
  return (
    <li className="border-ink/10 flex gap-4 border-b py-6" data-testid="cart-line">
      <div className="bg-sand relative aspect-[4/5] w-24 shrink-0">
        <Image src={product.featuredImage.url} alt="" fill sizes="96px" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col justify-between gap-2 sm:flex-row">
        <div>
          <Link href={`/${market.slug}/products/${product.handle}`} className="font-serif text-lg hover:underline">
            {product.title}
          </Link>
          {options.length > 0 && (
            <p className="text-ink/70 text-sm">{options.map((option) => option.value).join(' / ')}</p>
          )}
          <p className="text-ink/70 text-sm tabular-nums">{formatMoney(line.cost.amountPerQuantity, market.locale)}</p>
        </div>
        <div className="flex items-center gap-4 sm:flex-col sm:items-end">
          <div className="border-ink/20 flex items-center border">
            <QuantityButton line={line} market={market} quantity={line.quantity - 1} label={dictionary.cart.decrease}>
              −
            </QuantityButton>
            <span className="w-8 text-center tabular-nums" aria-label={dictionary.product.quantity}>
              {line.quantity}
            </span>
            <QuantityButton line={line} market={market} quantity={line.quantity + 1} label={dictionary.cart.increase}>
              +
            </QuantityButton>
          </div>
          <p className="tabular-nums">{formatMoney(line.cost.totalAmount, market.locale)}</p>
          <form action={updateCartLine}>
            <input type="hidden" name="market" value={market.slug} />
            <input type="hidden" name="lineId" value={line.id} />
            <input type="hidden" name="quantity" value="0" />
            <button type="submit" className="text-ink/70 text-sm underline">
              {dictionary.cart.remove}
              <span className="sr-only">: {product.title}</span>
            </button>
          </form>
        </div>
      </div>
    </li>
  );
}
