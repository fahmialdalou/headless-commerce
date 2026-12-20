import 'server-only';
import { notFound } from 'next/navigation';
import { market as marketParam } from 'next/root-params';
import { getDictionary } from './i18n/dictionaries';
import { findMarket } from './markets';

export async function currentMarket() {
  const market = findMarket(await marketParam());
  if (!market) notFound();
  return market;
}

export async function currentDictionary() {
  return getDictionary((await currentMarket()).language);
}
