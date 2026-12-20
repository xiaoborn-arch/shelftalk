import type { PriceEntry, Product, Store } from '@/types/models';

import { products } from './products';
import { stores } from './stores';

/** Fixed "today" for all mock data, so history and "time ago" labels never drift. */
export const MOCK_TODAY = '2026-12-20';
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

/** Up to 4 stores that carry a product: same-category stores, plus MegaMart for grocery items. */
function storesForProduct(product: Product): Store[] {
  const sameCategory = stores.filter((s) => s.category === product.category);
  const extra = product.category === 'Grocery' ? stores.filter((s) => s.id === 's-megamart') : [];
  return [...sameCategory, ...extra].slice(0, 4);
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

  const series: PriceEntry[] = [];
  for (let daysAgo = HISTORY_DAYS - 1; daysAgo >= 0; daysAgo--) {
    if (daysAgo % 7 === 0 && rand() < 0.6) {
      const step = (rand() - 0.5) * 0.08; // ±4%
      const pull = ((target - price) / target) * 0.3; // mean reversion
      price = Math.max(0.1, price * (1 + step + pull));
    }
    series.push({ productId: product.id, storeId: store.id, date: isoDaysAgo(daysAgo), price: round2(price) });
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
