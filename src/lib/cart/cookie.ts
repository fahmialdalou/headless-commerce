import 'server-only';
import { cookies } from 'next/headers';
import { commerce } from '../commerce';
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

export async function getCurrentCart(market: Market) {
  const id = await readCartId();
  if (!id) return null;
  try {
    return await commerce().getCart(id, market);
  } catch {
    return null;
  }
}
