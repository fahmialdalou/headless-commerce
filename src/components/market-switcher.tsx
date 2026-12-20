'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MARKETS, type Market } from '@/lib/markets';

export function MarketSwitcher({ current, label }: { current: Market; label: string }) {
  const pathname = usePathname();
  const rest = pathname.split('/').slice(2).join('/');
  return (
    <details className="relative">
      <summary className="cursor-pointer list-none text-sm tracking-wide uppercase [&::-webkit-details-marker]:hidden">
        <span className="sr-only">{label}: </span>
        {current.country} · {current.currency}
      </summary>
      <ul className="bg-paper border-ink/10 absolute right-0 z-20 mt-2 w-64 border p-2 shadow-sm">
        {MARKETS.map((market) => (
          <li key={market.slug}>
            <Link
              href={`/${market.slug}${rest ? `/${rest}` : ''}`}
              hrefLang={market.locale}
              lang={market.locale}
              aria-current={market.slug === current.slug ? 'true' : undefined}
              className="hover:bg-sand block px-3 py-2 text-sm aria-[current=true]:font-semibold"
              prefetch={false}
            >
              {market.label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
