'use client';

import { useActionState, useMemo, useState } from 'react';
import { addToCart, type CartActionState } from '@/lib/cart/actions';
import type { Variant } from '@/lib/commerce/types';
import { formatMoney } from '@/lib/money';
import { useAnnouncement } from './use-announcement';

type Labels = {
  addToCart: string;
  adding: string;
  soldOut: string;
  added: string;
  error: string;
  limit: string;
  regularPrice: string;
  salePrice: string;
};

export function AddToCart({
  variants,
  options,
  marketSlug,
  locale,
  labels,
}: {
  variants: Variant[];
  options: Array<{ name: string; values: string[] }>;
  marketSlug: string;
  locale: string;
  labels: Labels;
}) {
  const initial = variants.find((variant) => variant.availableForSale) ?? variants[0];
  const [selection, setSelection] = useState<Record<string, string>>(() =>
    Object.fromEntries(initial?.selectedOptions.map((option) => [option.name, option.value]) ?? []),
  );
  const variant = useMemo(
    () =>
      variants.find((candidate) =>
        candidate.selectedOptions.every((option) => selection[option.name] === option.value),
      ),
    [variants, selection],
  );
  const [state, action, pending] = useActionState<CartActionState, FormData>(addToCart, { status: 'idle', at: 0 });
  const announcement = useAnnouncement(
    state.status === 'added'
      ? labels.added
      : state.status === 'limit'
        ? labels.limit
        : state.status === 'error'
          ? labels.error
          : '',
    state.at,
  );
  const choosable = options.filter((option) => option.values.length > 1);
  const available = variant?.availableForSale ?? false;
  const onSale = variant?.compareAtPrice && Number(variant.compareAtPrice.amount) > Number(variant.price.amount);

  return (
    <div className="space-y-6">
      {variant && (
        <p className="text-xl tabular-nums" data-testid="price">
          {onSale && variant.compareAtPrice ? (
            <>
              <span className="sr-only">{labels.salePrice} </span>
              <span className="text-clay">{formatMoney(variant.price, locale)}</span>{' '}
              <span className="sr-only">{labels.regularPrice} </span>
              <s className="text-ink/70 text-base">{formatMoney(variant.compareAtPrice, locale)}</s>
            </>
          ) : (
            formatMoney(variant.price, locale)
          )}
        </p>
      )}

      {choosable.map((option) => (
        <fieldset key={option.name}>
          <legend className="mb-2 text-sm font-medium">
            {option.name}: <span className="font-normal">{selection[option.name]}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const id = `${option.name}-${value}`.replace(/\W+/g, '-');
              return (
                <label key={value} htmlFor={id} className="cursor-pointer">
                  <input
                    id={id}
                    type="radio"
                    name={`option-${option.name}`}
                    value={value}
                    checked={selection[option.name] === value}
                    onChange={() => setSelection((current) => ({ ...current, [option.name]: value }))}
                    className="peer sr-only"
                  />
                  <span className="border-ink/20 peer-checked:border-ink peer-focus-visible:outline-ink block border px-4 py-2 text-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                    {value}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      <form action={action} className="space-y-6">
        <input type="hidden" name="market" value={marketSlug} />
        <input type="hidden" name="variantId" value={variant?.id ?? ''} />
        <input type="hidden" name="quantity" value="1" />

        <button
          type="submit"
          disabled={!available || pending}
          className="bg-ink text-paper hover:bg-ink/90 disabled:bg-ink/40 w-full px-6 py-4 text-sm tracking-wide uppercase disabled:cursor-not-allowed"
        >
          {!available ? labels.soldOut : pending ? labels.adding : labels.addToCart}
        </button>
        <p role="status" className="min-h-6 text-sm">
          {announcement}
        </p>
      </form>
    </div>
  );
}
