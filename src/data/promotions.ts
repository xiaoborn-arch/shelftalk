import type { Promotion } from '@/types/models';

export const promotions: Promotion[] = [
  { id: 'promo-1', storeId: 's-freshmart', productId: 'p-coffee', headline: 'Ground Coffee $6.99', detail: 'Save $2 this week on 12 oz bags', color: '#1E9E5A' },
  { id: 'promo-2', storeId: 's-quickfuel', headline: '5¢ off every litre', detail: 'Weekend Petro-Points fuel deal', color: '#2563EB' },
  { id: 'promo-3', storeId: 's-threadline', productId: 'p-hoodie', headline: 'New: Fleece Hoodies', detail: 'Winter collection, 40% off in store', color: '#9333EA' },
  { id: 'promo-4', storeId: 's-burgerbarn', productId: 'p-burger', headline: 'Combo meal $7.99', detail: 'App-only Tuesday combo special', color: '#C2410C' },
  { id: 'promo-5', storeId: 's-megamart', productId: 'p-detergent', headline: 'Detergent $10.49', detail: 'Save $2.50 on 92 oz bottles', color: '#0F766E' },
  { id: 'promo-6', storeId: 's-valuefoods', productId: 'p-chicken', headline: 'Chicken Breast $3.79/lb', detail: 'Fresh butcher counter special', color: '#B91C1C' },
];
