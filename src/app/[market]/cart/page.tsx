import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { CartLines } from '@/components/cart-lines';
import { getCurrentCart } from '@/lib/cart/cookie';
import { currentMarket } from '@/lib/current-market';
import { getDictionary, type Dictionary } from '@/lib/i18n/dictionaries';
import { pricesIncludeTax, type Market } from '@/lib/markets';
import { formatMoney } from '@/lib/money';

export async function generateMetadata(): Promise<Metadata> {
  const market = await currentMarket();
  return { title: getDictionary(market.language).cart.title, robots: { index: false } };
}

async function CartContents({ market, dictionary }: { market: Market; dictionary: Dictionary }) {
  const { cart, unavailable } = await getCurrentCart(market);
  if (unavailable) {
    return (
      <p role="alert" className="py-10">
        {dictionary.cart.unavailable}
      </p>
    );
  }
  if (!cart || cart.lines.length === 0) {
    return (
      <div className="py-10">
        <p>{dictionary.cart.empty}</p>
        <Link href={`/${market.slug}/collections/all`} className="mt-6 inline-block underline">
          {dictionary.cart.continue}
        </Link>
      </div>
    );
  }
  return (
    <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
      <CartLines
        lines={cart.lines}
        marketSlug={market.slug}
        locale={market.locale}
        headingId="cart-heading"
        labels={{
          decrease: dictionary.cart.decrease,
          increase: dictionary.cart.increase,
          remove: dictionary.cart.remove,
          quantity: dictionary.cart.quantity,
          updated: dictionary.cart.updated,
          removed: dictionary.cart.removed,
          limit: dictionary.cart.limit,
          error: dictionary.cart.error,
        }}
      />
      <aside className="bg-sand h-fit p-6">
        <dl className="flex justify-between text-lg">
          <dt>{dictionary.cart.subtotal}</dt>
          <dd className="tabular-nums" data-testid="subtotal">
            {formatMoney(cart.cost.subtotalAmount, market.locale)}
          </dd>
        </dl>
        <p className="text-ink/70 mt-2 text-sm">
          {pricesIncludeTax(market) ? dictionary.cart.taxIncluded : dictionary.cart.taxExcluded}
        </p>
        <a
          href={cart.checkoutUrl}
          className="bg-ink text-paper hover:bg-ink/90 mt-6 block px-6 py-4 text-center text-sm tracking-wide uppercase"
        >
          {dictionary.cart.checkout}
        </a>
      </aside>
    </div>
  );
}

export default async function CartPage() {
  const market = await currentMarket();
  const dictionary = getDictionary(market.language);
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 id="cart-heading" tabIndex={-1} className="mb-6 font-serif text-4xl focus:outline-none">
        {dictionary.cart.title}
      </h1>
      <Suspense fallback={<p className="text-ink/70 py-10">…</p>}>
        <CartContents market={market} dictionary={dictionary} />
      </Suspense>
    </div>
  );
}
