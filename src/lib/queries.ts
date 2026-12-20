/**
 * The only place screens read data from. In Phase 5 these functions switch
 * from the mock arrays in `src/data` to Supabase, and screens stay the same.
 */
import { CURRENT_USER_ID, posts, priceHistory, products, promotions, stores, users } from '@/data';
import type {
  Category,
  Post,
  PriceAlert,
  PricePoint,
  PriceRange,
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

// ---------- Search ----------

export type ProductSearchResult = {
  product: Product;
  cheapest: LatestPrice;
  store: Store;
};

/** Products whose name or category contains the query. Word-prefix matches come first. */
export function searchProducts(query: string): ProductSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results: (ProductSearchResult & { rank: number })[] = [];
  for (const product of products) {
    const name = product.name.toLowerCase();
    const nameHit = name.includes(q);
    if (!nameHit && !product.category.toLowerCase().includes(q)) continue;
    const [cheapest] = pricesForProduct(product.id);
    const store = cheapest && getStore(cheapest.storeId);
    if (!cheapest || !store) continue;
    const prefix = name.split(' ').some((word) => word.startsWith(q));
    results.push({ product, cheapest, store, rank: prefix ? 0 : nameHit ? 1 : 2 });
  }
  return results
    .sort((a, b) => a.rank - b.rank || a.product.name.localeCompare(b.product.name))
    .map(({ product, cheapest, store }) => ({ product, cheapest, store }));
}

// ---------- Store detail ----------

const seriesFor = (productId: string, storeId: string) => priceHistory[`${productId}|${storeId}`];

/** Products with price history at a store. */
export function productsAtStore(storeId: string): Product[] {
  return products.filter((p) => seriesFor(p.id, storeId)?.length);
}

export type StorePrice = LatestPrice & { product: Product; date: string };

/** Latest receipt price for every product at a store, with week-over-week trend. */
export function latestPricesAtStore(storeId: string): StorePrice[] {
  return productsAtStore(storeId)
    .map((product) => {
      const latest = latestPrice(product.id, storeId);
      const date = seriesFor(product.id, storeId).at(-1)?.date ?? '';
      return latest ? { ...latest, product, date } : undefined;
    })
    .filter((p): p is StorePrice => p !== undefined)
    .sort((a, b) => a.product.name.localeCompare(b.product.name));
}

export type SaleItem = {
  product: Product;
  price: number;
  wasPrice: number;
  pctOff: number;
};

/** Products priced at least `minPctOff`% below their 90-day average at a store, biggest discount first. */
export function onSaleAtStore(storeId: string, minPctOff = 5): SaleItem[] {
  const items: SaleItem[] = [];
  for (const product of productsAtStore(storeId)) {
    const recent = seriesFor(product.id, storeId).slice(-90);
    const price = recent[recent.length - 1].price;
    const avg = recent.reduce((sum, e) => sum + e.price, 0) / recent.length;
    const pctOff = ((avg - price) / avg) * 100;
    if (pctOff >= minPctOff) {
      items.push({ product, price, wasPrice: Math.round(avg * 100) / 100, pctOff });
    }
  }
  return items.sort((a, b) => b.pctOff - a.pctOff);
}

export type NewlyCollected = {
  product: Product;
  price: number;
  trend: PriceTrend;
  /** Date of the receipt that last changed this price. */
  date: string;
};

/** Products whose price changed (a new receipt was collected) in the last `days` days, newest first. */
export function newlyCollectedAtStore(storeId: string, days = 7): NewlyCollected[] {
  const items: NewlyCollected[] = [];
  for (const product of productsAtStore(storeId)) {
    const series = seriesFor(product.id, storeId);
    for (let i = series.length - 1; i > 0 && i >= series.length - days; i--) {
      if (series[i].price !== series[i - 1].price) {
        items.push({
          product,
          price: series[i].price,
          trend: trendOf(series[i].price, series[i - 1].price),
          date: series[i].date,
        });
        break;
      }
    }
  }
  return items.sort(
    (a, b) => b.date.localeCompare(a.date) || a.product.name.localeCompare(b.product.name),
  );
}

export function storeOffers(storeId: string): Promotion[] {
  return promotions.filter((p) => p.storeId === storeId);
}

export function postsForStore(storeId: string): Post[] {
  return allPosts().filter((p) => p.storeId === storeId);
}

// ---------- Product detail ----------

const RANGE_DAYS: Record<PriceRange, number> = { week: 7, month: 30, year: 365 };

export type StoreComparison = LatestPrice & { store: Store };

/** Stores that carry a product, cheapest first, with today's price. */
export function compareAtStores(productId: string): StoreComparison[] {
  return pricesForProduct(productId)
    .map((p) => {
      const store = getStore(p.storeId);
      return store ? { ...p, store } : undefined;
    })
    .filter((p): p is StoreComparison => p !== undefined);
}

/**
 * Price history for the chart. With a storeId, that store's prices; otherwise
 * the daily average across every store that carries the product. The year
 * view keeps one point per week (ending today) so the chart stays light.
 */
export function priceSeries(productId: string, range: PriceRange, storeId?: string): PricePoint[] {
  const storeIds = storeId ? [storeId] : pricesForProduct(productId).map((p) => p.storeId);
  const all = storeIds.map((s) => seriesFor(productId, s)).filter((s) => s?.length);
  if (!all.length) return [];

  // All series end on MOCK_TODAY; align them from the end.
  const len = Math.min(...all.map((s) => s.length));
  const start = Math.max(0, len - RANGE_DAYS[range]);
  const points: PricePoint[] = [];
  for (let i = start; i < len; i++) {
    const at = (s: (typeof all)[number]) => s[s.length - len + i];
    const avg = all.reduce((sum, s) => sum + at(s).price, 0) / all.length;
    points.push({ date: at(all[0]).date, price: Math.round(avg * 100) / 100 });
  }
  if (range !== 'year') return points;
  return points.filter((_, i) => (points.length - 1 - i) % 7 === 0);
}

export type SeriesStats = {
  low: number;
  high: number;
  first: number;
  last: number;
  change: number;
  changePct: number;
};

export function seriesStats(points: PricePoint[]): SeriesStats | undefined {
  if (!points.length) return undefined;
  const prices = points.map((p) => p.price);
  const first = prices[0];
  const last = prices[prices.length - 1];
  const change = Math.round((last - first) * 100) / 100;
  return {
    low: Math.min(...prices),
    high: Math.max(...prices),
    first,
    last,
    change,
    changePct: first ? (change / first) * 100 : 0,
  };
}
