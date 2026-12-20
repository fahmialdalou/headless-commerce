import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { DEFAULT_MARKET, findMarket, type Market } from '../markets';
import { demoProvider } from './demo/provider';
import { storefrontConfig } from './shopify/client';
import { createShopifyProvider } from './shopify/provider';
import type { CommerceProvider, SortKey } from './types';

export const TAGS = {
  products: 'products',
  collections: 'collections',
  product: (handle: string) => `product:${handle}`,
  collection: (handle: string) => `collection:${handle}`,
} as const;

let cached: CommerceProvider | undefined;
export function commerce(): CommerceProvider {
  if (!cached) {
    const config = storefrontConfig();
    cached = config ? createShopifyProvider(config) : demoProvider;
  }
  return cached;
}

const market = (slug: string): Market => findMarket(slug) ?? DEFAULT_MARKET;

export async function getCollections(marketSlug: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.collections);
  return commerce().getCollections(market(marketSlug));
}

export async function getCollection(handle: string, marketSlug: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.collections, TAGS.collection(handle));
  return commerce().getCollection(handle, market(marketSlug));
}

export async function getCollectionProducts(handle: string, marketSlug: string, sort: SortKey) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.products, TAGS.collection(handle));
  return commerce().getCollectionProducts(handle, market(marketSlug), sort);
}

export async function getProduct(handle: string, marketSlug: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.products, TAGS.product(handle));
  return commerce().getProduct(handle, market(marketSlug));
}

export async function getProductRecommendations(productId: string, marketSlug: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.products);
  return commerce().getProductRecommendations(productId, market(marketSlug));
}

export async function getAllProductHandles() {
  'use cache';
  cacheLife('hours');
  cacheTag(TAGS.products);
  return commerce().getAllProductHandles();
}

export const isDemo = () => commerce().name === 'demo';
