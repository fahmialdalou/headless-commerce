import 'server-only';
import { cookies } from 'next/headers';
import { commerce } from '../commerce';
import type { Cart } from '../commerce/types';
import type { Market } from '../markets';

export const CART_COOKIE = 'cart';
const MAX_AGE = 60 * 60 * 24 * 30;

export async function readCartId(): Promise<string | undefined> {
  return (await cookies()).get(CART_COOKIE)?.value;
}

export async function writeCartId(id: string): Promise<void> {
  (await cookies()).set(CART_COOKIE, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE,
  });
}

/** `unavailable` means the backend failed, which is different from "no cart": the UI must not claim the cart is empty. */
export type CurrentCart = { cart: Cart | null; unavailable: boolean };

export async function getCurrentCart(market: Market): Promise<CurrentCart> {
  const id = await readCartId();
  if (!id) return { cart: null, unavailable: false };
  try {
    return { cart: await commerce().getCart(id, market), unavailable: false };
  } catch {
    return { cart: null, unavailable: true };
  }
}
