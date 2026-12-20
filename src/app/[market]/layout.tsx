import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import '../globals.css';
import { MarketSwitcher } from '@/components/market-switcher';
import { getCurrentCart } from '@/lib/cart/cookie';
import { getCollections, isDemo } from '@/lib/commerce';
import { BRAND } from '@/lib/commerce/demo/catalog';
import { currentMarket } from '@/lib/current-market';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { MARKETS, type Market } from '@/lib/markets';
import { SITE_URL } from '@/lib/seo/metadata';

export function generateStaticParams() {
  return MARKETS.map((market) => ({ market: market.slug }));
}

export async function generateMetadata(): Promise<Metadata> {
  const market = await currentMarket();
  return {
    metadataBase: new URL(SITE_URL),
    title: { template: `%s · ${BRAND.name}`, default: `${BRAND.name} · ${BRAND.tagline[market.language]}` },
    description: getDictionary(market.language).home.heroBody,
    openGraph: { siteName: BRAND.name, locale: market.locale.replace('-', '_'), type: 'website' },
  };
}

export const viewport: Viewport = { themeColor: '#faf7f2' };

function CartCount({ label, count }: { label: string; count: string }) {
  return (
    <>
      {label} <span className="inline-block min-w-[4ch] text-left tabular-nums">({count})</span>
    </>
  );
}

async function CartLink({ market, label }: { market: Market; label: string }) {
  const { cart, unavailable } = await getCurrentCart(market);
  return (
    <Link href={`/${market.slug}/cart`} className="text-sm tracking-wide uppercase" data-testid="cart-link">
      <CartCount label={label} count={unavailable ? '–' : String(cart?.totalQuantity ?? 0)} />
    </Link>
  );
}

export default async function RootLayout({ children }: LayoutProps<'/[market]'>) {
  const market = await currentMarket();
  const dictionary = getDictionary(market.language);
  // Navigation is not worth an error page: if the catalogue is unreachable and the cache has expired, render without it.
  const collections = await getCollections(market.slug).catch(() => []);

  return (
    <html lang={market.locale}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="bg-ink text-paper sr-only z-50 px-4 py-2 focus:not-sr-only focus:absolute">
          {dictionary.nav.skip}
        </a>
        <header className="border-ink/10 border-b">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-5">
            <Link href={`/${market.slug}`} className="font-serif text-2xl tracking-tight">
              {BRAND.name}
            </Link>
            <nav aria-label={dictionary.nav.shop} className="hidden md:block">
              <ul className="flex gap-8 text-sm">
                <li>
                  <Link href={`/${market.slug}/collections/all`} className="hover:underline">
                    {dictionary.nav.shop}
                  </Link>
                </li>
                {collections.map((collection) => (
                  <li key={collection.handle}>
                    <Link href={`/${market.slug}/collections/${collection.handle}`} className="hover:underline">
                      {collection.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex items-center gap-6">
              <MarketSwitcher current={market} label={dictionary.nav.market} />
              <Suspense
                fallback={
                  <Link href={`/${market.slug}/cart`} className="text-sm tracking-wide uppercase">
                    <CartCount label={dictionary.nav.cart} count="–" />
                  </Link>
                }
              >
                <CartLink market={market} label={dictionary.nav.cart} />
              </Suspense>
            </div>
          </div>
          <nav aria-label={dictionary.nav.shop} className="border-ink/10 border-t md:hidden">
            <ul className="flex gap-6 overflow-x-auto px-6 py-3 text-sm whitespace-nowrap">
              <li>
                <Link href={`/${market.slug}/collections/all`}>{dictionary.nav.shop}</Link>
              </li>
              {collections.map((collection) => (
                <li key={collection.handle}>
                  <Link href={`/${market.slug}/collections/${collection.handle}`}>{collection.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <main id="main" className="flex-1">
          {children}
        </main>
        <footer className="border-ink/10 text-ink/70 border-t">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-6 py-8 text-sm sm:flex-row">
            <p>{dictionary.footer.note}</p>
            <p>{isDemo() ? dictionary.footer.demo : dictionary.footer.live}</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
