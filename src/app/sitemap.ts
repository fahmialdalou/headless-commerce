import type { MetadataRoute } from 'next';
import { getAllProductHandles, getCollections } from '@/lib/commerce';
import { DEFAULT_MARKET, MARKETS } from '@/lib/markets';
import { SITE_URL } from '@/lib/seo/metadata';

function entry(path: string, lastModified?: string): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(MARKETS.map((market) => [market.locale, `${SITE_URL}/${market.slug}${path}`])),
    'x-default': `${SITE_URL}/${DEFAULT_MARKET.slug}${path}`,
  };
  return MARKETS.map((market) => ({
    url: `${SITE_URL}/${market.slug}${path}`,
    ...(lastModified ? { lastModified } : {}),
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [collections, products] = await Promise.all([getCollections(DEFAULT_MARKET.slug), getAllProductHandles()]);
  return [
    ...entry(''),
    ...entry('/collections/all'),
    ...collections.flatMap((collection) => entry(`/collections/${collection.handle}`, collection.updatedAt)),
    ...products.flatMap((product) => entry(`/products/${product.handle}`, product.updatedAt)),
  ];
}
