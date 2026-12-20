'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useActionState, useEffect } from 'react';
import { updateCartLine, type CartActionState } from '@/lib/cart/actions';
import { MAX_LINE_QUANTITY } from '@/lib/cart/limits';
import type { CartLine } from '@/lib/commerce/types';
import { formatMoney } from '@/lib/money';
import { useAnnouncement } from './use-announcement';

type Labels = {
  decrease: string;
  increase: string;
  remove: string;
  quantity: string;
  updated: string;
  removed: string;
  limit: string;
  error: string;
};

export function CartLines({
  lines,
  marketSlug,
  locale,
  headingId,
  labels,
}: {
  lines: CartLine[];
  marketSlug: string;
  locale: string;
  headingId: string;
  labels: Labels;
}) {
  const [state, action, pending] = useActionState<CartActionState, FormData>(updateCartLine, { status: 'idle', at: 0 });
  const message =
    state.status === 'updated'
      ? labels.updated
      : state.status === 'removed'
        ? labels.removed
        : state.status === 'limit'
          ? labels.limit
          : state.status === 'error'
            ? labels.error
            : '';
  const announcement = useAnnouncement(message, state.at);

  useEffect(() => {
    if (state.status === 'removed') document.getElementById(headingId)?.focus();
  }, [state, headingId]);

  const hidden = (line: CartLine, quantity: number) => (
    <>
      <input type="hidden" name="market" value={marketSlug} />
      <input type="hidden" name="lineId" value={line.id} />
      <input type="hidden" name="current" value={line.quantity} />
      <input type="hidden" name="quantity" value={quantity} />
    </>
  );

  return (
    <div>
      <p role="status" className="min-h-6 text-sm" data-testid="cart-status">
        {announcement}
      </p>
      <ul aria-busy={pending}>
        {lines.map((line) => {
          const { product } = line.merchandise;
          const options = line.merchandise.selectedOptions.filter((option) => option.value !== 'Default Title');
          return (
            <li key={line.id} className="border-ink/10 flex gap-4 border-b py-6" data-testid="cart-line">
              <div className="bg-sand relative aspect-[4/5] w-24 shrink-0">
                <Image src={product.featuredImage.url} alt="" fill sizes="96px" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col justify-between gap-2 sm:flex-row">
                <div>
                  <Link
                    href={`/${marketSlug}/products/${product.handle}`}
                    className="font-serif text-lg hover:underline"
                  >
                    {product.title}
                  </Link>
                  {options.length > 0 && (
                    <p className="text-ink/70 text-sm">{options.map((option) => option.value).join(' / ')}</p>
                  )}
                  <p className="text-ink/70 text-sm tabular-nums">{formatMoney(line.cost.amountPerQuantity, locale)}</p>
                </div>
                <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                  <div className="border-ink/20 flex items-center border">
                    <form action={action}>
                      {hidden(line, line.quantity - 1)}
                      <button
                        type="submit"
                        aria-label={`${labels.decrease}: ${product.title}`}
                        className="hover:bg-sand h-10 w-10 text-lg"
                      >
                        −
                      </button>
                    </form>
                    <span className="w-8 text-center tabular-nums">
                      <span className="sr-only">{labels.quantity}: </span>
                      {line.quantity}
                    </span>
                    <form action={action}>
                      {hidden(line, line.quantity + 1)}
                      <button
                        type="submit"
                        aria-label={`${labels.increase}: ${product.title}`}
                        disabled={line.quantity >= MAX_LINE_QUANTITY}
                        className="hover:bg-sand h-10 w-10 text-lg disabled:opacity-30"
                      >
                        +
                      </button>
                    </form>
                  </div>
                  <p className="tabular-nums">{formatMoney(line.cost.totalAmount, locale)}</p>
                  <form action={action}>
                    {hidden(line, 0)}
                    <button type="submit" className="text-ink/70 text-sm underline">
                      {labels.remove}
                      <span className="sr-only">: {product.title}</span>
                    </button>
                  </form>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
