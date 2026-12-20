import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { JsonLd } from '@/components/json-ld';
import { ProductCard } from '@/components/product-card';
import { CollectionSkeleton } from '@/components/skeletons';
import { getCollection, getCollectionProducts, getCollections } from '@/lib/commerce';
import type { SortKey } from '@/lib/commerce/types';
import { currentMarket } from '@/lib/current-market';
import { getDictionary, type Dictionary } from '@/lib/i18n/dictionaries';
import { DEFAULT_MARKET, type Market } from '@/lib/markets';
import { alternates, SITE_URL } from '@/lib/seo/metadata';

const SORT_KEYS: SortKey[] = ['featured', 'newest', 'price-asc', 'price-desc'];
const isSortKey = (value: unknown): value is SortKey => SORT_KEYS.includes(value as SortKey);

export async function generateStaticParams() {
  const collections = await getCollections(DEFAULT_MARKET.slug);
  return [{ handle: 'all' }, ...collections.map((collection) => ({ handle: collection.handle }))];
}

async function load(handle: string, market: Market) {
  if (handle === 'all') {
    const dictionary = getDictionary(market.language);
    return { handle, title: dictionary.collection.all, description: '' };
  }
  const collection = await getCollection(handle, market.slug);
  return collection ? { handle, title: collection.title, description: collection.description } : null;
}

export async function generateMetadata({ params }: PageProps<'/[market]/collections/[handle]'>): Promise<Metadata> {
  const { handle } = await params;
  const market = await currentMarket();
  const collection = await load(handle, market);
  if (!collection) return {};
  return {
    title: collection.title,
    description: collection.description || undefined,
    alternates: alternates(`/collections/${handle}`, market),
  };
}

async function Grid({
  handle,
  market,
  dictionary,
  sort,
}: {
  handle: string;
  market: Market;
  dictionary: Dictionary;
  sort: SortKey;
}) {
  const products = await getCollectionProducts(handle, market.slug, sort);
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-ink/70 text-sm" aria-live="polite">
          {dictionary.collection.count(products.length)}
        </p>
        <nav aria-label={dictionary.collection.sort} className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span className="text-ink/70">{dictionary.collection.sort}:</span>
          {SORT_KEYS.map((key) => (
            <Link
              key={key}
              href={key === 'featured' ? '?' : `?sort=${key}`}
              scroll={false}
              aria-current={key === sort ? 'true' : undefined}
              className="aria-[current=true]:text-ink text-ink/70 underline-offset-4 aria-[current=true]:underline"
            >
              {dictionary.collection.sorts[key]}
            </Link>
          ))}
        </nav>
      </div>
      {products.length === 0 ? (
        <p>{dictionary.collection.empty}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-3" data-testid="product-grid">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} market={market} dictionary={dictionary} eager={index < 2} />
          ))}
        </ul>
      )}
    </>
  );
}

async function SortedGrid({
  searchParams,
  ...props
}: Omit<Parameters<typeof Grid>[0], 'sort'> & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { sort } = await searchParams;
  return <Grid {...props} sort={isSortKey(sort) ? sort : 'featured'} />;
}

async function CollectionContents({ params, searchParams }: PageProps<'/[market]/collections/[handle]'>) {
  const { handle } = await params;
  const market = await currentMarket();
  const dictionary = getDictionary(market.language);
  const collection = await load(handle, market);
  if (!collection) notFound();

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: dictionary.nav.home, item: `${SITE_URL}/${market.slug}` },
            {
              '@type': 'ListItem',
              position: 2,
              name: collection.title,
              item: `${SITE_URL}/${market.slug}/collections/${handle}`,
            },
          ],
        }}
      />
      <header className="mb-10 max-w-2xl">
        <h1 className="font-serif text-4xl md:text-5xl">{collection.title}</h1>
        {collection.description && <p className="text-ink/70 mt-4 leading-relaxed">{collection.description}</p>}
      </header>
      <Suspense fallback={<Grid handle={handle} market={market} dictionary={dictionary} sort="featured" />}>
        <SortedGrid handle={handle} market={market} dictionary={dictionary} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

export default function CollectionPage(props: PageProps<'/[market]/collections/[handle]'>) {
  return (
    <Suspense fallback={<CollectionSkeleton />}>
      <CollectionContents {...props} />
    </Suspense>
  );
}
