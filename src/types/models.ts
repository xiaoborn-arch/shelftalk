import type { ImageSourcePropType } from 'react-native';

export type Category = 'Grocery' | 'Gas' | 'Retail' | 'Clothing' | 'Restaurants';

export type PriceSource = 'flyer' | 'community';

export const CATEGORIES: readonly Category[] = [
  'Grocery',
  'Gas',
  'Retail',
  'Clothing',
  'Restaurants',
] as const;

export type Store = {
  id: string;
  name: string;
  monogram: string;
  category: Category;
  address: string;
  hours: string;
  distanceKm: number;
  verified: boolean;
  flyerUrl?: string;
};

export type Product = {
  id: string;
  name: string;
  category: Category;
  unit: string;
  /** Typical shelf price in dollars, used to seed mock price history. */
  basePrice: number;
  /** Optional local bundled thumbnail image (static require). */
  image?: ImageSourcePropType;
};

/** One observed price for a product at a store on a given day (ISO date, yyyy-mm-dd). */
export type PriceEntry = {
  productId: string;
  storeId: string;
  date: string;
  price: number;
};

export type PriceTrend = 'up' | 'down' | 'flat';

export type User = {
  id: string;
  name: string;
  handle: string;
  avatarColor: string;
  followerIds: string[];
  followingIds: string[];
  followedStoreIds: string[];
  followedProductIds: string[];
};

export type Reply = {
  id: string;
  userId: string;
  text: string;
  createdAt: string;
  upvotes: number;
  replies: Reply[];
};

export type Post = {
  id: string;
  userId: string;
  storeId: string;
  text: string;
  createdAt: string;
  upvotes: number;
  flags: number;
  replies: Reply[];
};

export type Promotion = {
  id: string;
  storeId: string;
  productId?: string;
  headline: string;
  detail: string;
  /** Accent color for the promo card background. */
  color: string;
};

export type PriceAlert = {
  id: string;
  productId: string;
  storeId: string;
  oldPrice: number;
  newPrice: number;
  date: string;
};

/** One line on a submitted receipt. */
export type ReceiptItem = {
  productId: string;
  price: number;
};

/** A receipt the user submitted. Its prices become that store's prices for `date`. */
export type Receipt = {
  id: string;
  storeId: string;
  /** Shopping day the prices apply to (ISO date, yyyy-mm-dd). */
  date: string;
  createdAt: string;
  items: ReceiptItem[];
  /** Local photo of the paper receipt. It stays on the device. */
  photoUri?: string;
};

/** Timeframe for price history charts. */
export type PriceRange = 'week' | 'month' | 'year';

/** One point on a price history chart (ISO date, yyyy-mm-dd). */
export type PricePoint = {
  date: string;
  price: number;
};
