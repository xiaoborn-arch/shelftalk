import type { PriceEntry, Product, Store } from '@/types/models';

import { products } from './products';
import { stores } from './stores';

/** Compute "today" from the device's local date so new posts and history stay aligned. */
function localTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const MOCK_TODAY = localTodayIso();
export const HISTORY_DAYS = 365;

/** Small deterministic PRNG (mulberry32) seeded from a string. */
function seededRandom(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isoDaysAgo(daysAgo: number): string {
  const d = new Date(`${MOCK_TODAY}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Today's explicit price overrides so promo/post prices match and every store has a deal. */
const TODAY_OVERRIDES: Record<string, number> = {
  'p-coffee|s-freshmart': 6.99,
  'p-eggs|s-freshmart': 2.79,
  'p-chicken|s-valuefoods': 3.79,
  'p-bread|s-greenbasket': 2.29,
  'p-regular|s-quickfuel': 1.49,
  'p-premium|s-quickfuel': 1.62,
  'p-regular|s-petropoint': 1.59,
  'p-diesel|s-petropoint': 1.48,
  'p-detergent|s-megamart': 10.49,
  'p-batteries|s-homehub': 5.99,
  'p-hoodie|s-threadline': 20.4,
  'p-jeans|s-denimdepot': 35.99,
  'p-burger|s-burgerbarn': 7.99,
  'p-pizza|s-pizzaplanet': 11.99,
  'p-latte|s-javajunction': 3.95,
};

const RESTAURANT_STORES: Record<string, string[]> = {
  'p-burger': ['s-burgerbarn'],
  'p-pizza': ['s-pizzaplanet'],
  'p-fries': ['s-burgerbarn', 's-pizzaplanet'],
  'p-wings': ['s-burgerbarn', 's-pizzaplanet'],
  'p-latte': ['s-javajunction', 's-greenbasket'],
};

/** Stores that carry a product: realistic menus for restaurants, same-category plus Walmart for grocery. */
function storesForProduct(product: Product): Store[] {
  if (product.category === 'Restaurants') {
    const ids = RESTAURANT_STORES[product.id] ?? [];
    return ids.map((id) => stores.find((s) => s.id === id)).filter((s): s is Store => s !== undefined);
  }
  const sameCategory = stores.filter((s) => s.category === product.category);
  const extraIds =
    product.category === 'Grocery'
      ? product.id === 'p-coffee'
        ? ['s-megamart', 's-javajunction']
        : ['s-megamart']
      : [];
  const extra = extraIds
    .map((id) => stores.find((s) => s.id === id))
    .filter((s): s is Store => s !== undefined);
  return [...sameCategory, ...extra].slice(0, product.id === 'p-coffee' ? 5 : 4);
}

/**
 * 365 days of daily prices for one product at one store, oldest first.
 * The price moves at most once a week by a small step and drifts back toward
 * that store's typical price, so the history looks realistic.
 */
function generateSeries(product: Product, store: Store): PriceEntry[] {
  const rand = seededRandom(`${product.id}|${store.id}`);
  const storeFactor = 0.9 + rand() * 0.2; // each store is 10% cheaper to 10% pricier
  const target = product.basePrice * storeFactor;
  let price = target * (0.95 + rand() * 0.1);

  const override = TODAY_OVERRIDES[`${product.id}|${store.id}`];
  const series: PriceEntry[] = [];
  for (let daysAgo = HISTORY_DAYS - 1; daysAgo >= 0; daysAgo--) {
    if (daysAgo % 7 === 0 && rand() < 0.6) {
      const step = (rand() - 0.5) * 0.08; // ±4%
      const pull = ((target - price) / target) * 0.3; // mean reversion
      price = Math.max(0.1, price * (1 + step + pull));
    }
    const dayPrice = daysAgo === 0 && override !== undefined ? override : round2(price);
    series.push({ productId: product.id, storeId: store.id, date: isoDaysAgo(daysAgo), price: dayPrice });
  }
  return series;
}

/** All mock price history, keyed by `${productId}|${storeId}`. Each series is oldest first. */
export const priceHistory: Record<string, PriceEntry[]> = {};

for (const product of products) {
  for (const store of storesForProduct(product)) {
    priceHistory[`${product.id}|${store.id}`] = generateSeries(product, store);
  }
}
