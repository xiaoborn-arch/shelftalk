/**
 * The only place screens read data from. In Phase 5 these functions switch
 * from the mock arrays in `src/data` to Supabase, and screens stay the same.
 */
import { CURRENT_USER_ID, posts, priceHistory, products, promotions, stores, users } from '@/data';
import type {
  Category,
  Post,
  PriceAlert,
  PriceTrend,
  Product,
  Promotion,
  Reply,
  Store,
  User,
} from '@/types/models';

const storeById = new Map(stores.map((s) => [s.id, s]));
const productById = new Map(products.map((p) => [p.id, p]));
const userById = new Map(users.map((u) => [u.id, u]));

export const getStore = (id: string): Store | undefined => storeById.get(id);
export const getProduct = (id: string): Product | undefined => productById.get(id);
export const getUser = (id: string): User | undefined => userById.get(id);

export function getCurrentUser(): User {
  const me = userById.get(CURRENT_USER_ID);
  if (!me) throw new Error('Mock current user missing');
  return me;
}

// ---------- Prices ----------

export type LatestPrice = {
  productId: string;
  storeId: string;
  price: number;
  previousPrice: number;
  trend: PriceTrend;
};

function trendOf(now: number, before: number): PriceTrend {
  if (now > before) return 'up';
  if (now < before) return 'down';
  return 'flat';
}

/** Today's price and the price 7 days ago for a product at a store. */
export function latestPrice(productId: string, storeId: string): LatestPrice | undefined {
  const series = priceHistory[`${productId}|${storeId}`];
  if (!series?.length) return undefined;
  const price = series[series.length - 1].price;
  const previousPrice = series[Math.max(0, series.length - 8)].price;
  return { productId, storeId, price, previousPrice, trend: trendOf(price, previousPrice) };
}

/** Latest prices for a product at every store that carries it, cheapest first. */
export function pricesForProduct(productId: string): LatestPrice[] {
  return stores
    .map((s) => latestPrice(productId, s.id))
    .filter((p): p is LatestPrice => p !== undefined)
    .sort((a, b) => a.price - b.price);
}

export type CheapestDeal = {
  product: Product;
  best: LatestPrice;
  bestStore: Store;
  competitor: LatestPrice;
  competitorStore: Store;
  savings: number;
};

/** Products where the cheapest nearby store beats a competitor by the most money. */
export function cheapestNearYou(limit = 5): CheapestDeal[] {
  const deals: CheapestDeal[] = [];
  for (const product of products) {
    const [best, competitor] = pricesForProduct(product.id);
    const bestStore = best && getStore(best.storeId);
    const competitorStore = competitor && getStore(competitor.storeId);
    if (!best || !competitor || !bestStore || !competitorStore) continue;
    deals.push({
      product,
      best,
      bestStore,
      competitor,
      competitorStore,
      savings: competitor.price - best.price,
    });
  }
  return deals.sort((a, b) => b.savings - a.savings).slice(0, limit);
}

// ---------- Stores ----------

export type StoreFilter = Category | 'All';

export function storesByCategory(filter: StoreFilter): Store[] {
  const list = filter === 'All' ? stores : stores.filter((s) => s.category === filter);
  return [...list].sort((a, b) => a.distanceMiles - b.distanceMiles);
}

// ---------- Community ----------

export function allPosts(): Post[] {
  return [...posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Most upvoted posts from the last 3 mock days. */
export function trendingPosts(limit = 3): Post[] {
  const cutoff = '2026-12-18';
  return posts
    .filter((p) => p.createdAt >= cutoff)
    .sort((a, b) => b.upvotes - a.upvotes)
    .slice(0, limit);
}

export function countReplies(replies: Reply[]): number {
  return replies.reduce((sum, r) => sum + 1 + countReplies(r.replies), 0);
}

// ---------- Home ----------

export function getPromotions(): Promotion[] {
  return promotions;
}

// ---------- Profile ----------

export function followedStores(user: User): Store[] {
  return user.followedStoreIds.map(getStore).filter((s): s is Store => s !== undefined);
}

export function followedProducts(user: User): Product[] {
  return user.followedProductIds.map(getProduct).filter((p): p is Product => p !== undefined);
}

/** Week-over-week price changes on the user's followed products, biggest change first. */
export function priceAlerts(user: User, limit = 3): PriceAlert[] {
  const alerts: PriceAlert[] = [];
  for (const productId of user.followedProductIds) {
    for (const p of pricesForProduct(productId)) {
      if (p.trend === 'flat') continue;
      alerts.push({
        id: `${productId}|${p.storeId}`,
        productId,
        storeId: p.storeId,
        oldPrice: p.previousPrice,
        newPrice: p.price,
        date: priceHistory[`${productId}|${p.storeId}`].at(-1)?.date ?? '',
      });
    }
  }
  return alerts
    .sort((a, b) => Math.abs(b.newPrice - b.oldPrice) / b.oldPrice - Math.abs(a.newPrice - a.oldPrice) / a.oldPrice)
    .slice(0, limit);
}
