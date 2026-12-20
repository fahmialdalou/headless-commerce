import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { JsonLd } from '@/components/json-ld';
import { ProductCard } from '@/components/product-card';
import { getCollectionProducts, getCollections } from '@/lib/commerce';
import { BRAND } from '@/lib/commerce/demo/catalog';
import { currentMarket } from '@/lib/current-market';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { alternates, SITE_URL } from '@/lib/seo/metadata';

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: alternates('', await currentMarket()) };
}

export default async function HomePage() {
  const market = await currentMarket();
  const dictionary = getDictionary(market.language);
  const [products, collections] = await Promise.all([
    getCollectionProducts('all', market.slug, 'featured'),
    getCollections(market.slug),
  ]);

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: BRAND.name,
          url: `${SITE_URL}/${market.slug}`,
          logo: `${SITE_URL}/icon.svg`,
        }}
      />
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-12 md:grid-cols-2 md:py-20">
        <div className="max-w-xl">
          <h1 className="font-serif text-5xl leading-[1.05] tracking-tight md:text-6xl">{dictionary.home.heroTitle}</h1>
          <p className="text-ink/70 mt-6 text-lg leading-relaxed">{dictionary.home.heroBody}</p>
          <Link
            href={`/${market.slug}/collections/all`}
            className="bg-ink text-paper hover:bg-ink/90 mt-8 inline-block px-8 py-4 text-sm tracking-wide uppercase"
          >
            {dictionary.home.heroCta}
          </Link>
        </div>
        <div className="bg-sand relative aspect-[4/5]">
          <Image
            src="/images/products/hero.webp"
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12" aria-labelledby="featured">
        <h2 id="featured" className="mb-8 font-serif text-3xl">
          {dictionary.home.featured}
        </h2>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} market={market} dictionary={dictionary} />
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12" aria-labelledby="collections">
        <h2 id="collections" className="mb-8 font-serif text-3xl">
          {dictionary.home.collections}
        </h2>
        <ul className="grid gap-6 md:grid-cols-3">
          {collections.map((collection) => (
            <li key={collection.handle}>
              <Link href={`/${market.slug}/collections/${collection.handle}`} className="group block">
                <div className="bg-sand relative aspect-[4/3] overflow-hidden">
                  {collection.image && (
                    <Image
                      src={collection.image.url}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  )}
                </div>
                <h3 className="mt-3 font-serif text-xl">{collection.title}</h3>
                <p className="text-ink/70 line-clamp-2 text-sm">{collection.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
