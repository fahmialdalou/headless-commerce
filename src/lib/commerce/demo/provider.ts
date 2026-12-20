import type { Market } from '../../markets';
import { multiply, sum, type Money } from '../../money';
import type {
  Cart,
  CartLine,
  Collection,
  CommerceProvider,
  Image,
  Product,
  ProductSummary,
  SortKey,
  Variant,
} from '../types';
import { BRAND, COLLECTIONS, PRODUCTS, type DemoProduct, type DemoVariant } from './catalog';

const IMAGE_SIZE = { width: 1200, height: 1500 };
const image = (file: string, altText: string): Image => ({ url: `/images/products/${file}`, altText, ...IMAGE_SIZE });

const money = (variant: DemoVariant, market: Market, compare = false): Money | null => {
  const list = compare ? variant.compareAt : variant.price;
  return list ? { amount: list[market.currency], currencyCode: market.currency } : null;
};

function toVariant(product: DemoProduct, variant: DemoVariant, market: Market): Variant {
  const lang = market.language;
  const selectedOptions = product.options.map((option) => {
    const value = variant.options[option.name.en] ?? '';
    const label = option.values.find((entry) => entry.value === value)?.label[lang] ?? value;
    return { name: option.name[lang], value: label };
  });
  return {
    id: variant.id,
    title: selectedOptions.map((option) => option.value).join(' / ') || product.title[lang],
    sku: variant.sku,
    availableForSale: variant.available,
    selectedOptions,
    price: money(variant, market) as Money,
    compareAtPrice: money(variant, market, true),
  };
}

function toProduct(product: DemoProduct, market: Market): Product {
  const lang = market.language;
  const variants = product.variants.map((variant) => toVariant(product, variant, market));
  const amounts = variants.map((variant) => Number(variant.price.amount));
  const priceOf = (amount: number): Money => ({ amount: amount.toFixed(2), currencyCode: market.currency });
  const images = product.images.map((file, index) =>
    image(file, index === 0 ? product.imageAlt[lang] : `${product.imageAlt[lang]} (${String(index + 1)})`),
  );
  const details = product.details[lang].map((detail) => `<li>${detail}</li>`).join('');
  return {
    id: `demo/${product.handle}`,
    handle: product.handle,
    title: product.title[lang],
    vendor: BRAND.name,
    description: product.description[lang],
    descriptionHtml: `<p>${product.description[lang]}</p><ul>${details}</ul>`,
    productType: product.productType[lang],
    tags: product.tags,
    options: product.options.map((option) => ({
      name: option.name[lang],
      values: option.values.map((value) => value.label[lang]),
    })),
    variants,
    images,
    featuredImage: images[0] as Image,
    priceRange: { min: priceOf(Math.min(...amounts)), max: priceOf(Math.max(...amounts)) },
    availableForSale: variants.some((variant) => variant.availableForSale),
    seo: { title: null, description: null },
    updatedAt: product.updatedAt,
  };
}

const summary = (product: Product): ProductSummary => ({
  id: product.id,
  handle: product.handle,
  title: product.title,
  featuredImage: product.featuredImage,
  priceRange: product.priceRange,
  availableForSale: product.availableForSale,
  productType: product.productType,
});

const SORTERS: Record<SortKey, (a: DemoProduct, b: DemoProduct, market: Market) => number> = {
  featured: (a, b) => a.featuredRank - b.featuredRank,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  'price-asc': (a, b, market) => minPrice(a, market) - minPrice(b, market),
  'price-desc': (a, b, market) => minPrice(b, market) - minPrice(a, market),
};
const minPrice = (product: DemoProduct, market: Market) =>
  Math.min(...product.variants.map((variant) => Number(variant.price[market.currency])));

/**
 * The demo cart is stateless: its id encodes the lines, and the storefront stores that id in a
 * cookie just as it stores a Shopify cart id. Nothing is kept on the server between requests.
 */
type EncodedLine = [variantId: string, quantity: number];
export { MAX_LINE_QUANTITY } from '../../cart/limits';
import { MAX_LINE_QUANTITY } from '../../cart/limits';
const MAX_LINES = 50;

export function encodeCart(lines: EncodedLine[]): string {
  return `demo-cart:${Buffer.from(JSON.stringify(lines)).toString('base64url')}`;
}

export function decodeCart(id: string): EncodedLine[] | null {
  if (!id.startsWith('demo-cart:')) return null;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(id.slice('demo-cart:'.length), 'base64url').toString('utf8'));
    if (!Array.isArray(parsed)) return null;
    const lines = new Map<string, number>();
    for (const line of parsed.slice(0, MAX_LINES * 4)) {
      if (
        !Array.isArray(line) ||
        typeof line[0] !== 'string' ||
        !Number.isInteger(line[1]) ||
        (line[1] as number) <= 0
      ) {
        continue;
      }
      const [variantId, quantity] = line as EncodedLine;
      if (!findVariant(variantId)?.variant.available) continue;
      lines.set(variantId, Math.min((lines.get(variantId) ?? 0) + quantity, MAX_LINE_QUANTITY));
    }
    return [...lines].slice(0, MAX_LINES);
  } catch {
    return null;
  }
}

function findVariant(variantId: string): { product: DemoProduct; variant: DemoVariant } | undefined {
  for (const product of PRODUCTS) {
    const variant = product.variants.find((entry) => entry.id === variantId);
    if (variant) return { product, variant };
  }
  return undefined;
}

function buildCart(lines: EncodedLine[], market: Market): Cart {
  const id = encodeCart(lines);
  const cartLines: CartLine[] = lines.flatMap(([variantId, quantity]) => {
    const found = findVariant(variantId);
    if (!found) return [];
    const product = toProduct(found.product, market);
    const variant = toVariant(found.product, found.variant, market);
    return [
      {
        id: variantId,
        quantity,
        merchandise: {
          id: variant.id,
          title: variant.title,
          selectedOptions: variant.selectedOptions,
          product: { handle: product.handle, title: product.title, featuredImage: product.featuredImage },
        },
        cost: { amountPerQuantity: variant.price, totalAmount: multiply(variant.price, quantity) },
      },
    ];
  });
  const subtotal = sum(
    cartLines.map((line) => line.cost.totalAmount),
    market.currency,
  );
  return {
    id,
    checkoutUrl: `/${market.slug}/checkout/demo`,
    totalQuantity: cartLines.reduce((total, line) => total + line.quantity, 0),
    lines: cartLines,
    cost: { subtotalAmount: subtotal, totalAmount: subtotal },
  };
}

function mergeLines(
  existing: EncodedLine[],
  additions: Array<{ merchandiseId: string; quantity: number }>,
): EncodedLine[] {
  const merged = new Map(existing);
  for (const { merchandiseId, quantity } of additions) {
    const found = findVariant(merchandiseId);
    if (!found) throw new Error(`Unknown variant ${merchandiseId}`);
    if (!found.variant.available) throw new Error(`${merchandiseId} is sold out`);
    merged.set(merchandiseId, Math.min((merged.get(merchandiseId) ?? 0) + quantity, MAX_LINE_QUANTITY));
  }
  return [...merged];
}

export const demoProvider: CommerceProvider = {
  name: 'demo',
  getCollections: (market) => Promise.resolve(COLLECTIONS.map((collection) => toCollection(collection, market))),
  getCollection: (handle, market) => {
    const collection = COLLECTIONS.find((entry) => entry.handle === handle);
    return Promise.resolve(collection ? toCollection(collection, market) : null);
  },
  getCollectionProducts: (handle, market, sort) =>
    Promise.resolve(
      PRODUCTS.filter((product) => handle === 'all' || product.collection === handle)
        .sort((a, b) => SORTERS[sort](a, b, market))
        .map((product) => summary(toProduct(product, market))),
    ),
  getProduct: (handle, market) => {
    const product = PRODUCTS.find((entry) => entry.handle === handle);
    return Promise.resolve(product ? toProduct(product, market) : null);
  },
  getProductRecommendations: (productId, market) => {
    const source = PRODUCTS.find((entry) => `demo/${entry.handle}` === productId);
    const related = PRODUCTS.filter((entry) => entry !== source)
      .sort(
        (a, b) =>
          Number(b.collection === source?.collection) - Number(a.collection === source?.collection) ||
          a.featuredRank - b.featuredRank,
      )
      .slice(0, 4);
    return Promise.resolve(related.map((product) => summary(toProduct(product, market))));
  },
  getAllProductHandles: () => Promise.resolve(PRODUCTS.map(({ handle, updatedAt }) => ({ handle, updatedAt }))),
  getCart: (cartId, market) => {
    const lines = decodeCart(cartId);
    return Promise.resolve(lines ? buildCart(lines, market) : null);
  },
  createCart: (market, lines) => Promise.resolve().then(() => buildCart(mergeLines([], lines), market)),
  addCartLines: (cartId, market, lines) =>
    Promise.resolve().then(() => buildCart(mergeLines(decodeCart(cartId) ?? [], lines), market)),
  updateCartLines: (cartId, market, updates) => {
    const lines = new Map(decodeCart(cartId) ?? []);
    for (const { id, quantity } of updates) {
      if (quantity <= 0) lines.delete(id);
      else if (lines.has(id)) lines.set(id, Math.min(quantity, MAX_LINE_QUANTITY));
    }
    return Promise.resolve(buildCart([...lines], market));
  },
  removeCartLines: (cartId, market, lineIds) =>
    Promise.resolve(
      buildCart(
        (decodeCart(cartId) ?? []).filter(([id]) => !lineIds.includes(id)),
        market,
      ),
    ),
};

function toCollection(collection: (typeof COLLECTIONS)[number], market: Market): Collection {
  return {
    handle: collection.handle,
    title: collection.title[market.language],
    description: collection.description[market.language],
    image: image(collection.image, collection.title[market.language]),
    seo: { title: null, description: null },
    updatedAt: collection.updatedAt,
  };
}
