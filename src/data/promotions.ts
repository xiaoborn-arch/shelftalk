import type { Promotion } from '@/types/models';

export const promotions: Promotion[] = [
  { id: 'promo-1', storeId: 's-freshmart', productId: 'p-coffee', headline: 'Ground Coffee $6.99', detail: 'Save $2 this week at FreshMart', color: '#1E9E5A' },
  { id: 'promo-2', storeId: 's-quickfuel', headline: '10¢ off every gallon', detail: 'QuickFuel weekend fuel deal', color: '#2563EB' },
  { id: 'promo-3', storeId: 's-threadline', productId: 'p-hoodie', headline: 'New: Fleece Hoodies', detail: 'Winter collection, 40% off at Threadline', color: '#9333EA' },
  { id: 'promo-4', storeId: 's-burgerbarn', productId: 'p-burger', headline: 'Combo meal $7.99', detail: 'Burger Barn app-only Tuesday deal', color: '#F97316' },
];
