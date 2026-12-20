import Link from 'next/link';
import { currentMarket } from '@/lib/current-market';
import { getDictionary } from '@/lib/i18n/dictionaries';

export default async function NotFound() {
  const market = await currentMarket();
  const dictionary = getDictionary(market.language);
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="font-serif text-4xl">{dictionary.notFound.title}</h1>
      <p className="text-ink/70 mt-4">{dictionary.notFound.body}</p>
      <Link href={`/${market.slug}`} className="mt-8 inline-block underline">
        {dictionary.notFound.back}
      </Link>
    </div>
  );
}
