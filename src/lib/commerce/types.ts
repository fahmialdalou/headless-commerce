import type { Market } from '../markets';
import type { Money } from '../money';

export type Image = { url: string; altText: string; width: number; height: number };

export type SelectedOption = { name: string; value: string };

export type Variant = {
  id: string;
  title: string;
  sku: string;
  availableForSale: boolean;
  selectedOptions: SelectedOption[];
  price: Money;
  compareAtPrice: Money | null;
};

export type Product = {
  id: string;
  handle: string;
  title: string;
  vendor: string;
  description: string;
  descriptionHtml: string;
  productType: string;
  tags: string[];
  options: Array<{ name: string; values: string[] }>;
  variants: Variant[];
  images: Image[];
  featuredImage: Image;
  priceRange: { min: Money; max: Money };
  availableForSale: boolean;
  seo: { title: string | null; description: string | null };
  updatedAt: string;
};

export type ProductSummary = Pick<
  Product,
  'id' | 'handle' | 'title' | 'featuredImage' | 'priceRange' | 'availableForSale' | 'productType'
>;

export type Collection = {
  handle: string;
  title: string;
  description: string;
  image: Image | null;
  seo: { title: string | null; description: string | null };
  updatedAt: string;
};

export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export type CartLine = {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    selectedOptions: SelectedOption[];
    product: Pick<Product, 'handle' | 'title' | 'featuredImage'>;
  };
  cost: { amountPerQuantity: Money; totalAmount: Money };
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  lines: CartLine[];
  cost: { subtotalAmount: Money; totalAmount: Money };
};

/** Everything the storefront needs from a commerce backend. Shopify and the local demo both implement it. */
export interface CommerceProvider {
  readonly name: 'shopify' | 'demo';
  getCollections(market: Market): Promise<Collection[]>;
  getCollection(handle: string, market: Market): Promise<Collection | null>;
  getCollectionProducts(handle: string, market: Market, sort: SortKey): Promise<ProductSummary[]>;
  getProduct(handle: string, market: Market): Promise<Product | null>;
  getProductRecommendations(productId: string, market: Market): Promise<ProductSummary[]>;
  getAllProductHandles(): Promise<Array<{ handle: string; updatedAt: string }>>;
  getCart(cartId: string, market: Market): Promise<Cart | null>;
  createCart(market: Market, lines: Array<{ merchandiseId: string; quantity: number }>): Promise<Cart>;
  addCartLines(
    cartId: string,
    market: Market,
    lines: Array<{ merchandiseId: string; quantity: number }>,
  ): Promise<Cart>;
  updateCartLines(cartId: string, market: Market, lines: Array<{ id: string; quantity: number }>): Promise<Cart>;
  removeCartLines(cartId: string, market: Market, lineIds: string[]): Promise<Cart>;
}
