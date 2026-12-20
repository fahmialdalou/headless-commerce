'use server';

import { refresh } from 'next/cache';
import { commerce } from '../commerce';
import { findMarket } from '../markets';
import { readCartId, writeCartId } from './cookie';

export type AddToCartState = { status: 'idle' | 'added' | 'error'; at: number };

const MAX_QUANTITY = 20;

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' && value.length <= 300 ? value : '';
}

function quantityOf(formData: FormData, min: number): number | null {
  const quantity = Number(field(formData, 'quantity'));
  return Number.isInteger(quantity) && quantity >= min && quantity <= MAX_QUANTITY ? quantity : null;
}

function marketOf(formData: FormData) {
  const market = findMarket(field(formData, 'market'));
  if (!market) throw new Error('Unknown market');
  return market;
}

export async function addToCart(_previous: AddToCartState, formData: FormData): Promise<AddToCartState> {
  const merchandiseId = field(formData, 'variantId');
  const quantity = quantityOf(formData, 1);
  const market = findMarket(field(formData, 'market'));
  if (!merchandiseId || !quantity || !market) return { status: 'error', at: Date.now() };

  try {
    const provider = commerce();
    const lines = [{ merchandiseId, quantity }];
    const cartId = await readCartId();
    const existing = cartId ? await provider.getCart(cartId, market).catch(() => null) : null;
    const cart = existing
      ? await provider.addCartLines(existing.id, market, lines)
      : await provider.createCart(market, lines);
    await writeCartId(cart.id);
    refresh();
    return { status: 'added', at: Date.now() };
  } catch {
    return { status: 'error', at: Date.now() };
  }
}

export async function updateCartLine(formData: FormData): Promise<void> {
  const cartId = await readCartId();
  const lineId = field(formData, 'lineId');
  const quantity = quantityOf(formData, 0);
  if (!cartId || !lineId || quantity === null) return;
  const market = marketOf(formData);
  const provider = commerce();
  const cart =
    quantity === 0
      ? await provider.removeCartLines(cartId, market, [lineId])
      : await provider.updateCartLines(cartId, market, [{ id: lineId, quantity }]);
  await writeCartId(cart.id);
  refresh();
}
