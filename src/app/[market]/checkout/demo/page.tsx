import type { Metadata } from 'next';
import Link from 'next/link';
import { currentMarket } from '@/lib/current-market';
import { getDictionary } from '@/lib/i18n/dictionaries';

export async function generateMetadata(): Promise<Metadata> {
  const market = await currentMarket();
  return { title: getDictionary(market.language).checkout.title, robots: { index: false } };
}

export default async function DemoCheckoutPage() {
  const market = await currentMarket();
  const dictionary = getDictionary(market.language);
  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      <h1 className="font-serif text-4xl">{dictionary.checkout.title}</h1>
      <p className="text-ink/70 mt-6 leading-relaxed">{dictionary.checkout.body}</p>
      <Link href={`/${market.slug}/cart`} className="mt-8 inline-block underline">
        {dictionary.checkout.back}
      </Link>
    </div>
  );
}
