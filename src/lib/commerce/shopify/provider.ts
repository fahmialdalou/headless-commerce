import type { Market } from '../../markets';
import type { Money } from '../../money';
import type { Cart, Collection, CommerceProvider, Image, Product, ProductSummary, SortKey } from '../types';
import { storefrontFetch, StorefrontError, type StorefrontConfig } from './client';
import {
  ALL_PRODUCTS_QUERY,
  CART_BUYER_IDENTITY_MUTATION,
  CART_CREATE_MUTATION,
  CART_LINES_ADD_MUTATION,
  CART_LINES_REMOVE_MUTATION,
  CART_LINES_UPDATE_MUTATION,
  CART_QUERY,
  COLLECTION_PRODUCTS_QUERY,
  COLLECTION_QUERY,
  COLLECTIONS_QUERY,
  PRODUCT_HANDLES_QUERY,
  PRODUCT_QUERY,
  RECOMMENDATIONS_QUERY,
} from './operations';

type ShopifyImage = { url: string; altText: string | null; width: number | null; height: number | null };
type ShopifyCard = {
  id: string;
  handle: string;
  title: string;
  productType: string;
  availableForSale: boolean;
  featuredImage: ShopifyImage | null;
  priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
};
type ShopifyProduct = ShopifyCard & {
  vendor: string;
  description: string;
  descriptionHtml: string;
  tags: string[];
  updatedAt: string;
  seo: { title: string | null; description: string | null };
  options: Array<{ name: string; optionValues: Array<{ name: string }> }>;
  images: { nodes: ShopifyImage[] };
  variants: {
    nodes: Array<{
      id: string;
      title: string;
      sku: string | null;
      availableForSale: boolean;
      selectedOptions: Array<{ name: string; value: string }>;
      price: Money;
      compareAtPrice: Money | null;
    }>;
  };
};
type ShopifyCart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  buyerIdentity: { countryCode: string | null } | null;
  cost: { subtotalAmount: Money; totalAmount: Money };
  lines: {
    nodes: Array<{
      id: string;
      quantity: number;
      cost: { amountPerQuantity: Money; totalAmount: Money };
      merchandise: {
        id: string;
        title: string;
        selectedOptions: Array<{ name: string; value: string }>;
        product: { handle: string; title: string; featuredImage: ShopifyImage | null };
      };
    }>;
  };
};
type CartPayload = { cart: ShopifyCart | null; userErrors: Array<{ code: string | null; message: string }> };

const PLACEHOLDER: Image = { url: '/images/placeholder.webp', altText: '', width: 1200, height: 1500 };

export function toImage(image: ShopifyImage | null, fallbackAlt: string): Image {
  if (!image) return { ...PLACEHOLDER, altText: fallbackAlt };
  return {
    url: image.url,
    altText: image.altText ?? fallbackAlt,
    width: image.width ?? PLACEHOLDER.width,
    height: image.height ?? PLACEHOLDER.height,
  };
}

export function toSummary(product: ShopifyCard): ProductSummary {
  return {
    id: product.id,
    handle: product.handle,
    title: product.title,
    productType: product.productType,
    availableForSale: product.availableForSale,
    featuredImage: toImage(product.featuredImage, product.title),
    priceRange: { min: product.priceRange.minVariantPrice, max: product.priceRange.maxVariantPrice },
  };
}

export function toProduct(product: ShopifyProduct): Product {
  const images = product.images.nodes.map((image) => toImage(image, product.title));
  return {
    ...toSummary(product),
    vendor: product.vendor,
    description: product.description,
    descriptionHtml: product.descriptionHtml,
    tags: product.tags,
    updatedAt: product.updatedAt,
    seo: product.seo,
    options: product.options.map((option) => ({
      name: option.name,
      values: option.optionValues.map((value) => value.name),
    })),
    images: images.length > 0 ? images : [toImage(product.featuredImage, product.title)],
    variants: product.variants.nodes.map((variant) => ({ ...variant, sku: variant.sku ?? '' })),
  };
}

export function toCart(cart: ShopifyCart): Cart {
  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity,
    cost: cart.cost,
    lines: cart.lines.nodes.map((line) => ({
      id: line.id,
      quantity: line.quantity,
      cost: line.cost,
      merchandise: {
        id: line.merchandise.id,
        title: line.merchandise.title,
        selectedOptions: line.merchandise.selectedOptions,
        product: {
          handle: line.merchandise.product.handle,
          title: line.merchandise.product.title,
          featuredImage: toImage(line.merchandise.product.featuredImage, line.merchandise.product.title),
        },
      },
    })),
  };
}

const SORT: Record<SortKey, { sortKey: string; reverse: boolean }> = {
  featured: { sortKey: 'COLLECTION_DEFAULT', reverse: false },
  newest: { sortKey: 'CREATED', reverse: true },
  'price-asc': { sortKey: 'PRICE', reverse: false },
  'price-desc': { sortKey: 'PRICE', reverse: true },
};
const ALL_SORT: Record<SortKey, { sortKey: string; reverse: boolean }> = {
  ...SORT,
  featured: { sortKey: 'BEST_SELLING', reverse: false },
  newest: { sortKey: 'CREATED_AT', reverse: true },
};

const context = (market: Market) => ({ country: market.country, language: market.language.toUpperCase() });

function rawCartOrThrow(payload: CartPayload): ShopifyCart {
  if (payload.userErrors.length > 0 || !payload.cart) {
    throw new StorefrontError(payload.userErrors.map((error) => error.message).join('; ') || 'Cart update failed');
  }
  return payload.cart;
}

const cartOrThrow = (payload: CartPayload): Cart => toCart(rawCartOrThrow(payload));

export function createShopifyProvider(config: StorefrontConfig, fetchImpl: typeof fetch = fetch): CommerceProvider {
  const request = <T>(query: string, variables: Record<string, unknown>) =>
    storefrontFetch<T>(config, query, variables, fetchImpl);

  return {
    name: 'shopify',
    async getCollections(market) {
      const data = await request<{
        collections: {
          nodes: Array<Omit<Collection, 'image'> & { image: ShopifyImage | null }>;
        };
      }>(COLLECTIONS_QUERY, context(market));
      return data.collections.nodes.map((collection) => ({
        ...collection,
        image: collection.image ? toImage(collection.image, collection.title) : null,
      }));
    },
    async getCollection(handle, market) {
      const data = await request<{
        collection: (Omit<Collection, 'image'> & { image: ShopifyImage | null }) | null;
      }>(COLLECTION_QUERY, { handle, ...context(market) });
      const collection = data.collection;
      if (!collection) return null;
      return { ...collection, image: collection.image ? toImage(collection.image, collection.title) : null };
    },
    async getCollectionProducts(handle, market, sort) {
      if (handle === 'all') {
        const data = await request<{ products: { nodes: ShopifyCard[] } }>(ALL_PRODUCTS_QUERY, {
          ...ALL_SORT[sort],
          ...context(market),
        });
        return data.products.nodes.map(toSummary);
      }
      const data = await request<{ collection: { products: { nodes: ShopifyCard[] } } | null }>(
        COLLECTION_PRODUCTS_QUERY,
        { handle, ...SORT[sort], ...context(market) },
      );
      return data.collection?.products.nodes.map(toSummary) ?? [];
    },
    async getProduct(handle, market) {
      const data = await request<{ product: ShopifyProduct | null }>(PRODUCT_QUERY, { handle, ...context(market) });
      return data.product ? toProduct(data.product) : null;
    },
    async getProductRecommendations(productId, market) {
      const data = await request<{ productRecommendations: ShopifyCard[] | null }>(RECOMMENDATIONS_QUERY, {
        productId,
        ...context(market),
      });
      return (data.productRecommendations ?? []).slice(0, 4).map(toSummary);
    },
    async getAllProductHandles() {
      const handles: Array<{ handle: string; updatedAt: string }> = [];
      let after: string | null = null;
      for (let page = 0; page < 40; page++) {
        const data: {
          products: {
            pageInfo: { hasNextPage: boolean; endCursor: string | null };
            nodes: Array<{ handle: string; updatedAt: string }>;
          };
        } = await request(PRODUCT_HANDLES_QUERY, { after });
        handles.push(...data.products.nodes);
        if (!data.products.pageInfo.hasNextPage) break;
        after = data.products.pageInfo.endCursor;
      }
      return handles;
    },
    async getCart(cartId, market) {
      const data = await request<{ cart: ShopifyCart | null }>(CART_QUERY, { cartId, ...context(market) });
      if (!data.cart) return null;
      if (data.cart.buyerIdentity?.countryCode === market.country) return toCart(data.cart);
      // @inContext does not re-price an existing cart: its currency follows the buyer identity's country.
      const updated = await request<{ cartBuyerIdentityUpdate: CartPayload }>(CART_BUYER_IDENTITY_MUTATION, {
        cartId,
        buyerIdentity: { countryCode: market.country },
        ...context(market),
      });
      return cartOrThrow(updated.cartBuyerIdentityUpdate);
    },
    async createCart(market, lines) {
      const data = await request<{ cartCreate: CartPayload }>(CART_CREATE_MUTATION, {
        input: { lines, buyerIdentity: { countryCode: market.country } },
        ...context(market),
      });
      return cartOrThrow(data.cartCreate);
    },
    async addCartLines(cartId, market, lines) {
      const data = await request<{ cartLinesAdd: CartPayload }>(CART_LINES_ADD_MUTATION, {
        cartId,
        lines,
        ...context(market),
      });
      return cartOrThrow(data.cartLinesAdd);
    },
    async updateCartLines(cartId, market, lines) {
      const data = await request<{ cartLinesUpdate: CartPayload }>(CART_LINES_UPDATE_MUTATION, {
        cartId,
        lines,
        ...context(market),
      });
      return cartOrThrow(data.cartLinesUpdate);
    },
    async removeCartLines(cartId, market, lineIds) {
      const data = await request<{ cartLinesRemove: CartPayload }>(CART_LINES_REMOVE_MUTATION, {
        cartId,
        lineIds,
        ...context(market),
      });
      return cartOrThrow(data.cartLinesRemove);
    },
  };
}
