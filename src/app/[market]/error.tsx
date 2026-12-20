'use client';

import { useParams } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { findMarket } from '@/lib/markets';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { market } = useParams<{ market: string }>();
  const dictionary = getDictionary(findMarket(market)?.language ?? 'en');
  return (
    <div className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="font-serif text-4xl">{dictionary.error.title}</h1>
      <p className="text-ink/70 mt-4">{dictionary.error.body}</p>
      <button type="button" onClick={reset} className="mt-8 underline">
        {dictionary.error.retry}
      </button>
    </div>
  );
}
