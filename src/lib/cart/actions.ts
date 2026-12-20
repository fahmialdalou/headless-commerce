'use server';

import { refresh } from 'next/cache';
import { commerce } from '../commerce';
import { findMarket } from '../markets';
import { readCartId, writeCartId } from './cookie';
import { MAX_LINE_QUANTITY } from './limits';

export type CartActionState = {
  status: 'idle' | 'added' | 'updated' | 'removed' | 'limit' | 'error';
  at: number;
};

const MAX_ACCEPTED_QUANTITY = 999;

const state = (status: CartActionState['status']): CartActionState => ({ status, at: Date.now() });

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' && value.length <= 300 ? value : '';
}

function quantityOf(formData: FormData, min: number, max: number): number | null {
  const quantity = Number(field(formData, 'quantity'));
  return Number.isInteger(quantity) && quantity >= min && quantity <= max ? quantity : null;
}

export async function addToCart(_previous: CartActionState, formData: FormData): Promise<CartActionState> {
  const merchandiseId = field(formData, 'variantId');
  const quantity = quantityOf(formData, 1, MAX_LINE_QUANTITY);
  const market = findMarket(field(formData, 'market'));
  if (!merchandiseId || !quantity || !market) return state('error');

  try {
    const provider = commerce();
    const cartId = await readCartId();
    // A failed lookup throws and ends here: replacing the cart on a transient error would lose the visitor's items.
    const existing = cartId ? await provider.getCart(cartId, market) : null;
    const inCart = existing?.lines.find((line) => line.merchandise.id === merchandiseId)?.quantity ?? 0;
    if (inCart + quantity > MAX_LINE_QUANTITY) return state('limit');

    const lines = [{ merchandiseId, quantity }];
    const cart = existing
      ? await provider.addCartLines(existing.id, market, lines)
      : await provider.createCart(market, lines);
    await writeCartId(cart.id);
    refresh();
    return state('added');
  } catch {
    return state('error');
  }
}

export async function updateCartLine(_previous: CartActionState, formData: FormData): Promise<CartActionState> {
  const lineId = field(formData, 'lineId');
  const quantity = quantityOf(formData, 0, MAX_ACCEPTED_QUANTITY);
  const market = findMarket(field(formData, 'market'));
  const current = Number(field(formData, 'current'));
  if (!lineId || quantity === null || !market) return state('error');
  if (quantity > MAX_LINE_QUANTITY && quantity > current) return state('limit');

  try {
    const cartId = await readCartId();
    if (!cartId) return state('error');
    const provider = commerce();
    const cart =
      quantity === 0
        ? await provider.removeCartLines(cartId, market, [lineId])
        : await provider.updateCartLines(cartId, market, [{ id: lineId, quantity }]);
    await writeCartId(cart.id);
    refresh();
    return state(quantity === 0 ? 'removed' : 'updated');
  } catch {
    return state('error');
  }
}
