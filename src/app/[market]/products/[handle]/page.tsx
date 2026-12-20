import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { AddToCart } from '@/components/add-to-cart';
import { JsonLd } from '@/components/json-ld';
import { ProductCard } from '@/components/product-card';
import { ProductSkeleton } from '@/components/skeletons';
import { getAllProductHandles, getProduct, getProductRecommendations } from '@/lib/commerce';
import { currentMarket } from '@/lib/current-market';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { alternates, SITE_URL } from '@/lib/seo/metadata';

export async function generateStaticParams() {
  const handles = await getAllProductHandles();
  return handles.map(({ handle }) => ({ handle }));
}

export async function generateMetadata({ params }: PageProps<'/[market]/products/[handle]'>): Promise<Metadata> {
  const { handle } = await params;
  const market = await currentMarket();
  const product = await getProduct(handle, market.slug);
  if (!product) return {};
  const description = product.seo.description ?? product.description.slice(0, 160);
  return {
    title: product.seo.title ?? product.title,
    description,
    alternates: alternates(`/products/${handle}`, market),
    openGraph: {
      type: 'website',
      title: product.title,
      description,
      images: [
        { url: product.featuredImage.url, width: product.featuredImage.width, height: product.featuredImage.height },
      ],
    },
  };
}

async function ProductDetails({ params }: Pick<PageProps<'/[market]/products/[handle]'>, 'params'>) {
  const { handle } = await params;
  const market = await currentMarket();
  const dictionary = getDictionary(market.language);
  const product = await getProduct(handle, market.slug);
  if (!product) notFound();
  const recommendations = await getProductRecommendations(product.id, market.slug);
  const url = `${SITE_URL}/${market.slug}/products/${product.handle}`;

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ProductGroup',
          name: product.title,
          description: product.description,
          url,
          brand: { '@type': 'Brand', name: product.vendor },
          productGroupID: product.id,
          hasVariant: product.variants.map((variant) => ({
            '@type': 'Product',
            name: `${product.title} – ${variant.title}`,
            sku: variant.sku || undefined,
            image: `${product.featuredImage.url.startsWith('http') ? '' : SITE_URL}${product.featuredImage.url}`,
            offers: {
              '@type': 'Offer',
              url,
              price: variant.price.amount,
              priceCurrency: variant.price.currencyCode,
              availability: variant.availableForSale ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            },
          })),
        }}
      />
      <div className="grid gap-10 md:grid-cols-[3fr_2fr] lg:gap-16">
        <div className="grid gap-4">
          {product.images.map((image, index) => (
            <div key={image.url} className="bg-sand relative aspect-[4/5]">
              <Image
                src={image.url}
                alt={image.altText}
                fill
                preload={index === 0}
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : undefined}
                sizes="(min-width: 768px) 60vw, 100vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
        <div className="md:sticky md:top-8 md:self-start">
          <p className="text-ink/70 text-sm tracking-wide uppercase">{product.productType}</p>
          <h1 className="mt-2 font-serif text-4xl leading-tight">{product.title}</h1>
          <div className="mt-6">
            <AddToCart
              variants={product.variants}
              options={product.options}
              marketSlug={market.slug}
              locale={market.locale}
              labels={{
                addToCart: dictionary.product.addToCart,
                adding: dictionary.product.adding,
                soldOut: dictionary.product.soldOut,
                added: dictionary.product.added,
                error: dictionary.cart.error,
                limit: dictionary.product.limit,
                regularPrice: dictionary.product.regularPrice,
                salePrice: dictionary.product.salePrice,
              }}
            />
          </div>
          <section className="border-ink/10 mt-8 border-t pt-6" aria-labelledby="details">
            <h2 id="details" className="mb-3 text-sm font-medium tracking-wide uppercase">
              {dictionary.product.details}
            </h2>
            <div className="prose-product text-ink/80" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
          </section>
        </div>
      </div>

      {recommendations.length > 0 && (
        <section className="mt-20" aria-labelledby="related">
          <h2 id="related" className="mb-8 font-serif text-3xl">
            {dictionary.product.related}
          </h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
            {recommendations.map((item) => (
              <ProductCard key={item.id} product={item} market={market} dictionary={dictionary} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function ProductPage({ params }: PageProps<'/[market]/products/[handle]'>) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}
