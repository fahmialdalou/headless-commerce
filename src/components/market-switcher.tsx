'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { MARKETS, type Market } from '@/lib/markets';

export function MarketSwitcher({ current, label }: { current: Market; label: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const details = useRef<HTMLDetailsElement>(null);
  const rest = pathname.split('/').slice(2).join('/');

  useEffect(() => {
    const element = details.current;
    if (!element) return;
    const close = (focusSummary: boolean) => {
      if (!element.open) return;
      element.open = false;
      if (focusSummary) element.querySelector('summary')?.focus();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(true);
    };
    const onPointer = (event: PointerEvent) => {
      if (!element.contains(event.target as Node)) close(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  return (
    <details ref={details} className="relative">
      <summary className="cursor-pointer list-none text-sm tracking-wide uppercase [&::-webkit-details-marker]:hidden">
        <span className="sr-only">{label}: </span>
        {current.language} · {current.country} · {current.currency}
      </summary>
      <ul className="bg-paper border-ink/10 absolute right-0 z-20 mt-2 w-64 border p-2 shadow-sm">
        {MARKETS.map((market) => {
          const href = `/${market.slug}${rest ? `/${rest}` : ''}`;
          return (
            <li key={market.slug}>
              <Link
                href={href}
                hrefLang={market.locale}
                lang={market.locale}
                aria-current={market.slug === current.slug ? 'true' : undefined}
                className="hover:bg-sand block px-3 py-2 text-sm aria-[current=true]:font-semibold"
                prefetch={false}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                  event.preventDefault();
                  if (details.current) details.current.open = false;
                  router.push(`${href}${window.location.search}`);
                }}
              >
                {market.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
