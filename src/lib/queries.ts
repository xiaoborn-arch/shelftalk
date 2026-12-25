/**
 * The only place screens read and write data. Reads merge the mock data in
 * `src/data` with what the user created on this device (`local-store.ts`).
 * In Phase 5 these functions switch to Supabase, and screens stay the same.
 *
 * Screens read through `useQueries()` (src/hooks/use-queries.ts) so they
 * re-render when local data changes. Writes can be called directly.
 */
import {
  CURRENT_USER_ID,
  MOCK_TODAY,
  posts as mockPosts,
  priceHistory,
  products,
  promotions,
  stores,
  users,
} from '@/data';
import type {
  Category,
  Post,
  PriceAlert,
  PriceEntry,
  PricePoint,
  PriceRange,
  PriceSource,
  PriceTrend,
  Product,
  Promotion,
  Receipt,
  ReceiptItem,
  Reply,
  Store,
  User,
} from '@/types/models';

import {
  getLocalState,
  getRevision,
  hydrateLocalState,
  isHydrated,
  newId,
  resetLocalState,
  subscribe,
  updateLocalState,
  type LocalReply,
} from './local-store';

const storeById = new Map(stores.map((s) => [s.id, s]));
const productById = new Map(products.map((p) => [p.id, p]));
const userById = new Map(users.map((u) => [u.id, u]));

export const getStore = (id: string): Store | undefined => storeById.get(id);
export const getProduct = (id: string): Product | undefined => productById.get(id);
export const getUser = (id: string): User | undefined => userById.get(id);

/** The app's "today": the last day of price history. */
export const todayIso = (): string => MOCK_TODAY;

// ---------- Local data lifecycle (used by hooks and the root layout) ----------

export const subscribeToData = subscribe;
export const dataRevision = getRevision;
export const loadLocalData = hydrateLocalState;
export const isLocalDataLoaded = isHydrated;

/** Erase everything created on this device and go back to the mock data. */
export function resetLocalData() {
  resetLocalState();
}

// ---------- Derived data, rebuilt when local data changes ----------

type Derived = {
  /** `${productId}|${storeId}` → date → price, from submitted receipts. */
  overrides: Map<string, Map<string, number>>;
  series: Map<string, PriceEntry[]>;
  posts: Post[];
  postById: Map<string, Post>;
  upvoted: Set<string>;
  flagged: Set<string>;
};

let derived: Derived | undefined;
let derivedRevision = -1;

function getDerived(): Derived {
  if (derived && derivedRevision === getRevision()) return derived;
  const local = getLocalState();

  const overrides = new Map<string, Map<string, number>>();
  const byOldest = [...local.receipts].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const receipt of byOldest) {
    for (const item of receipt.items) {
      const key = `${item.productId}|${receipt.storeId}`;
      const dates = overrides.get(key) ?? new Map<string, number>();
      dates.set(receipt.date, item.price);
      overrides.set(key, dates);
    }
  }

  const upvoted = new Set(local.upvoted);
  const flagged = new Set(local.flagged);
  const posts = mergePosts(local.posts, local.replies, upvoted, flagged);

  derived = {
    overrides,
    series: new Map(),
    posts,
    postById: new Map(posts.map((p) => [p.id, p])),
    upvoted,
    flagged,
  };
  derivedRevision = getRevision();
  return derived;
}

function mergePosts(
  localPosts: Post[],
  localReplies: LocalReply[],
  upvoted: Set<string>,
  flagged: Set<string>,
): Post[] {
  const childrenOf = new Map<string, LocalReply[]>();
  for (const r of localReplies) {
    const key = r.parentId ?? `post:${r.postId}`;
    childrenOf.set(key, [...(childrenOf.get(key) ?? []), r]);
  }

  const byOldest = (a: Reply, b: Reply) => a.createdAt.localeCompare(b.createdAt);
  const vote = (id: string) => (upvoted.has(id) ? 1 : 0);

  const localToReply = (r: LocalReply): Reply => ({
    id: r.id,
    userId: r.userId,
    text: r.text,
    createdAt: r.createdAt,
    upvotes: vote(r.id),
    replies: (childrenOf.get(r.id) ?? []).map(localToReply).sort(byOldest),
  });

  const mergeReplies = (replies: Reply[], extra: LocalReply[]): Reply[] =>
    [
      ...replies.map((r) => ({
        ...r,
        upvotes: r.upvotes + vote(r.id),
        replies: mergeReplies(r.replies, childrenOf.get(r.id) ?? []),
      })),
      ...extra.map(localToReply),
    ].sort(byOldest);

  return [...localPosts, ...mockPosts].map((p) => ({
    ...p,
    upvotes: p.upvotes + vote(p.id),
    flags: p.flags + (flagged.has(p.id) ? 1 : 0),
    replies: mergeReplies(p.replies, childrenOf.get(`post:${p.id}`) ?? []),
  }));
}

/** A product's daily prices at a store, with receipt prices applied. Oldest first. */
function seriesFor(productId: string, storeId: string): PriceEntry[] | undefined {
  const key = `${productId}|${storeId}`;
  const base = priceHistory[key];
  if (!base) return undefined;
  const d = getDerived();
  const cached = d.series.get(key);
  if (cached) return cached;
  const dates = d.overrides.get(key);
  const series = dates
    ? base.map((e) => (dates.has(e.date) ? { ...e, price: dates.get(e.date)! } : e))
    : base;
  d.series.set(key, series);
  return series;
}

// ---------- Current user and follows ----------

export function getCurrentUser(): User {
  const me = userById.get(CURRENT_USER_ID);
  if (!me) throw new Error('Mock current user missing');
  const local = getLocalState();
  const customName = local.profileName?.trim();
  const customHandle = customName
    ? customName.toLowerCase().replace(/[^a-z0-9]/g, '') || me.handle
    : me.handle;
  return {
    ...me,
    name: customName || me.name,
    handle: customHandle,
    followedStoreIds: local.followedStoreIds ?? me.followedStoreIds,
    followedProductIds: local.followedProductIds ?? me.followedProductIds,
  };
}

export const isOnboardingComplete = (): boolean => getLocalState().onboardingComplete;
export const getUserPostalCode = (): string | undefined => getLocalState().postalCode ?? undefined;

export function completeOnboarding(options?: { name?: string; postalCode?: string }) {
  const name = options?.name?.trim().slice(0, 40) || null;
  const postalCode = options?.postalCode?.trim().slice(0, 12) || null;
  updateLocalState((s) => ({
    ...s,
    onboardingComplete: true,
    profileName: name,
    postalCode,
  }));
}

export function resetOnboarding() {
  updateLocalState((s) => ({ ...s, onboardingComplete: false }));
}

export const isFollowingStore = (storeId: string) =>
  getCurrentUser().followedStoreIds.includes(storeId);

export const isFollowingProduct = (productId: string) =>
  getCurrentUser().followedProductIds.includes(productId);

const toggleIn = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

export function toggleFollowStore(storeId: string) {
  const ids = toggleIn(getCurrentUser().followedStoreIds, storeId);
  updateLocalState((s) => ({ ...s, followedStoreIds: ids }));
}

export function toggleFollowProduct(productId: string) {
  const ids = toggleIn(getCurrentUser().followedProductIds, productId);
  updateLocalState((s) => ({ ...s, followedProductIds: ids }));
}

// ---------- Prices ----------

export type LatestPrice = {
  productId: string;
  storeId: string;
  price: number;
  previousPrice: number;
  trend: PriceTrend;
  source: PriceSource;
};

function priceSourceFor(productId: string, storeId: string, date = MOCK_TODAY): PriceSource {
  return getDerived().overrides.get(`${productId}|${storeId}`)?.has(date) ? 'community' : 'flyer';
}

function trendOf(now: number, before: number): PriceTrend {
  if (now > before) return 'up';
  if (now < before) return 'down';
  return 'flat';
}

/** Today's price and the price 7 days ago for a product at a store. */
export function latestPrice(productId: string, storeId: string): LatestPrice | undefined {
  const series = seriesFor(productId, storeId);
  if (!series?.length) return undefined;
  const price = series[series.length - 1].price;
  const previousPrice = series[Math.max(0, series.length - 8)].price;
  return {
    productId,
    storeId,
    price,
    previousPrice,
    trend: trendOf(price, previousPrice),
    source: priceSourceFor(productId, storeId),
  };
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
export function cheapestNearYou(limit = 5, category: StoreFilter = 'All'): CheapestDeal[] {
  const deals: CheapestDeal[] = [];
  for (const product of products) {
    if (category !== 'All' && product.category !== category) continue;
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
  return [...list].sort((a, b) => a.distanceKm - b.distanceKm);
}

export function allStores(): Store[] {
  return storesByCategory('All');
}

// ---------- Community ----------

export type PostFilter = 'all' | 'following';

/** Newest first. "following" keeps posts about stores the user follows. */
export function allPosts(filter: PostFilter = 'all'): Post[] {
  const followed = new Set(getCurrentUser().followedStoreIds);
  return getDerived()
    .posts.filter((p) => filter === 'all' || followed.has(p.storeId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Most upvoted posts from the last 3 days, optionally filtered by store category. */
export function trendingPosts(limit = 3, category: StoreFilter = 'All'): Post[] {
  const cutoff = new Date(Date.now() - 3 * 24 * 3_600_000).toISOString();
  const matchesCategory = (p: Post) =>
    category === 'All' || getStore(p.storeId)?.category === category;
  const recent = getDerived()
    .posts.filter((p) => p.createdAt >= cutoff && matchesCategory(p))
    .sort((a, b) => b.upvotes - a.upvotes)
    .slice(0, limit);
  if (recent.length > 0 || category === 'All') return recent;
  return getDerived()
    .posts.filter(matchesCategory)
    .sort((a, b) => b.upvotes - a.upvotes)
    .slice(0, limit);
}

export function getPost(id: string): Post | undefined {
  return getDerived().postById.get(id);
}

export function postsForStore(storeId: string): Post[] {
  return allPosts().filter((p) => p.storeId === storeId);
}

export function countReplies(replies: Reply[]): number {
  return replies.reduce((sum, r) => sum + 1 + countReplies(r.replies), 0);
}

export const isUpvoted = (id: string) => getDerived().upvoted.has(id);
export const isFlagged = (postId: string) => getDerived().flagged.has(postId);
export const isMine = (item: { userId: string }) => item.userId === CURRENT_USER_ID;

/** Posts flagged this many times are shown as "disputed". */
export const DISPUTED_FLAGS = 3;

export const MAX_POST_LENGTH = 500;

const cleanText = (text: string) => text.trim().slice(0, MAX_POST_LENGTH);

export function createPost(storeId: string, text: string): Post | undefined {
  const body = cleanText(text);
  if (!body || !getStore(storeId)) return undefined;
  const post: Post = {
    id: newId('post'),
    userId: CURRENT_USER_ID,
    storeId,
    text: body,
    createdAt: new Date().toISOString(),
    upvotes: 0,
    flags: 0,
    replies: [],
  };
  updateLocalState((s) => ({ ...s, posts: [post, ...s.posts] }));
  return post;
}

/** Reply to a post, or to one of its replies when `parentId` is given. */
export function createReply(postId: string, text: string, parentId?: string): string | undefined {
  const body = cleanText(text);
  if (!body || !getPost(postId)) return undefined;
  const reply: LocalReply = {
    id: newId('reply'),
    postId,
    parentId,
    userId: CURRENT_USER_ID,
    text: body,
    createdAt: new Date().toISOString(),
  };
  updateLocalState((s) => ({ ...s, replies: [...s.replies, reply] }));
  return reply.id;
}

/** Delete one of the user's own posts, with its replies. */
export function deletePost(postId: string) {
  updateLocalState((s) => ({
    ...s,
    posts: s.posts.filter((p) => p.id !== postId),
    replies: s.replies.filter((r) => r.postId !== postId),
  }));
}

/** Upvote or un-upvote a post or a reply. */
export function toggleUpvote(id: string) {
  updateLocalState((s) => ({ ...s, upvoted: toggleIn(s.upvoted, id) }));
}

/** Flag a post as wrong, or take the flag back. */
export function toggleFlag(postId: string) {
  updateLocalState((s) => ({ ...s, flagged: toggleIn(s.flagged, postId) }));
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
        date: seriesFor(productId, p.storeId)?.at(-1)?.date ?? '',
      });
    }
  }
  return alerts
    .sort(
      (a, b) =>
        Math.abs(b.newPrice - b.oldPrice) / b.oldPrice -
        Math.abs(a.newPrice - a.oldPrice) / a.oldPrice,
    )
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

/** Stores whose name, category, or address contains the query. Word-prefix name matches come first. */
export function searchStores(query: string): Store[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results: { store: Store; rank: number }[] = [];
  for (const store of stores) {
    const name = store.name.toLowerCase();
    const nameHit = name.includes(q);
    if (
      !nameHit &&
      !store.category.toLowerCase().includes(q) &&
      !store.address.toLowerCase().includes(q)
    ) {
      continue;
    }
    const prefix = name.split(' ').some((word) => word.startsWith(q));
    results.push({ store, rank: prefix ? 0 : nameHit ? 1 : 2 });
  }
  return results
    .sort((a, b) => a.rank - b.rank || a.store.distanceKm - b.store.distanceKm)
    .map(({ store }) => store);
}

// ---------- Store detail ----------

/** Products with price history at a store. */
export function productsAtStore(storeId: string): Product[] {
  return products.filter((p) => priceHistory[`${p.id}|${storeId}`]?.length);
}

export type StorePrice = LatestPrice & { product: Product; date: string };

/** Latest receipt price for every product at a store, with week-over-week trend. */
export function latestPricesAtStore(storeId: string): StorePrice[] {
  return productsAtStore(storeId)
    .map((product) => {
      const latest = latestPrice(product.id, storeId);
      const date = seriesFor(product.id, storeId)?.at(-1)?.date ?? '';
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
  source: PriceSource;
};

/** Products priced at least `minPctOff`% below their 90-day average at a store, biggest discount first. */
export function onSaleAtStore(storeId: string, minPctOff = 5): SaleItem[] {
  const items: SaleItem[] = [];
  for (const product of productsAtStore(storeId)) {
    const recent = (seriesFor(product.id, storeId) ?? []).slice(-90);
    if (!recent.length) continue;
    const price = recent[recent.length - 1].price;
    const avg = recent.reduce((sum, e) => sum + e.price, 0) / recent.length;
    const pctOff = ((avg - price) / avg) * 100;
    if (pctOff >= minPctOff) {
      items.push({
        product,
        price,
        wasPrice: Math.round(avg * 100) / 100,
        pctOff,
        source: priceSourceFor(product.id, storeId),
      });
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
  source: PriceSource;
};

/** Products whose price changed (a new receipt was collected) in the last `days` days, newest first. */
export function newlyCollectedAtStore(storeId: string, days = 7): NewlyCollected[] {
  const items: NewlyCollected[] = [];
  for (const product of productsAtStore(storeId)) {
    const series = seriesFor(product.id, storeId) ?? [];
    for (let i = series.length - 1; i > 0 && i >= series.length - days; i--) {
      if (series[i].price !== series[i - 1].price) {
        items.push({
          product,
          price: series[i].price,
          trend: trendOf(series[i].price, series[i - 1].price),
          date: series[i].date,
          source: priceSourceFor(product.id, storeId, series[i].date),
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
  const all = storeIds
    .map((s) => seriesFor(productId, s))
    .filter((s): s is PriceEntry[] => !!s?.length);
  if (!all.length) return [];

  // All series end on MOCK_TODAY; align them from the end.
  const len = Math.min(...all.map((s) => s.length));
  const start = Math.max(0, len - RANGE_DAYS[range]);
  const points: PricePoint[] = [];
  for (let i = start; i < len; i++) {
    const at = (s: PriceEntry[]) => s[s.length - len + i];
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

// ---------- Receipts ----------

/** The user's submitted receipts, newest first. */
export function myReceipts(): Receipt[] {
  return [...getLocalState().receipts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getReceipt(id: string): Receipt | undefined {
  return getLocalState().receipts.find((r) => r.id === id);
}

export const receiptTotal = (receipt: Receipt) =>
  Math.round(receipt.items.reduce((sum, i) => sum + i.price, 0) * 100) / 100;

/** How many prices the user has shared from receipts. */
export function sharedPriceCount(): number {
  return getLocalState().receipts.reduce((sum, r) => sum + r.items.length, 0);
}

/**
 * Parse a typed price ("3.49", "$3.49", "3,49"). Returns undefined unless it
 * is a positive amount under $10,000 with at most 2 decimals.
 */
export function parsePrice(text: string): number | undefined {
  const cleaned = text.trim().replace(/^\$/, '').replace(',', '.');
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return undefined;
  const value = Number(cleaned);
  return value > 0 && value < 10000 ? Math.round(value * 100) / 100 : undefined;
}

/** True when a price is far (over 50%) from today's price at that store, so worth a second look. */
export function isUnusualPrice(productId: string, storeId: string, price: number): boolean {
  const current = latestPrice(productId, storeId)?.price;
  return current !== undefined && Math.abs(price - current) / current > 0.5;
}

/**
 * Save a receipt. Its prices become the store's prices for today, so they
 * show up everywhere: store pages, product graphs, Home and alerts.
 */
export function submitReceipt(input: {
  storeId: string;
  items: ReceiptItem[];
  photoUri?: string;
}): Receipt | undefined {
  const carried = new Set(productsAtStore(input.storeId).map((p) => p.id));
  const items = input.items.filter((i) => carried.has(i.productId) && i.price > 0);
  if (!getStore(input.storeId) || !items.length) return undefined;
  const receipt: Receipt = {
    id: newId('receipt'),
    storeId: input.storeId,
    date: MOCK_TODAY,
    createdAt: new Date().toISOString(),
    items,
    photoUri: input.photoUri,
  };
  updateLocalState((s) => ({ ...s, receipts: [...s.receipts, receipt] }));
  return receipt;
}

/** Remove a receipt. Its prices go back to what they were before. */
export function deleteReceipt(id: string) {
  updateLocalState((s) => ({ ...s, receipts: s.receipts.filter((r) => r.id !== id) }));
}
