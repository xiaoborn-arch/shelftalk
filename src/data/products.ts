import type { Product } from '@/types/models';

import { PRODUCT_IMAGES } from './product-images';

const rawProducts: Product[] = [
  // Grocery
  { id: 'p-milk', name: 'Whole Milk', category: 'Grocery', unit: '4 L', basePrice: 3.99 },
  { id: 'p-eggs', name: 'Large Eggs', category: 'Grocery', unit: '12 ct', basePrice: 3.49 },
  { id: 'p-bread', name: 'Whole Wheat Bread', category: 'Grocery', unit: '20 oz', basePrice: 2.99 },
  { id: 'p-bananas', name: 'Bananas', category: 'Grocery', unit: '1 lb', basePrice: 0.65 },
  { id: 'p-chicken', name: 'Chicken Breast', category: 'Grocery', unit: '1 lb', basePrice: 4.49 },
  { id: 'p-rice', name: 'Long Grain Rice', category: 'Grocery', unit: '5 lb', basePrice: 5.99 },
  { id: 'p-coffee', name: 'Ground Coffee', category: 'Grocery', unit: '12 oz', basePrice: 8.99 },
  { id: 'p-apples', name: 'Gala Apples', category: 'Grocery', unit: '3 lb bag', basePrice: 4.29 },
  // Gas
  { id: 'p-regular', name: 'Regular Unleaded', category: 'Gas', unit: 'per L', basePrice: 1.55 },
  { id: 'p-premium', name: 'Premium Unleaded', category: 'Gas', unit: 'per L', basePrice: 1.79 },
  { id: 'p-diesel', name: 'Diesel', category: 'Gas', unit: 'per L', basePrice: 1.65 },
  // Retail
  { id: 'p-towels', name: 'Paper Towels', category: 'Retail', unit: '6 rolls', basePrice: 9.99 },
  { id: 'p-detergent', name: 'Laundry Detergent', category: 'Retail', unit: '92 oz', basePrice: 12.99 },
  { id: 'p-batteries', name: 'AA Batteries', category: 'Retail', unit: '8 pk', basePrice: 7.49 },
  { id: 'p-earbuds', name: 'Wireless Earbuds', category: 'Retail', unit: '1 pair', basePrice: 39.99 },
  { id: 'p-shampoo', name: 'Shampoo', category: 'Retail', unit: '12 oz', basePrice: 5.49 },
  // Clothing
  { id: 'p-tee', name: 'Cotton T-Shirt', category: 'Clothing', unit: '1 shirt', basePrice: 12.0 },
  { id: 'p-jeans', name: 'Slim Fit Jeans', category: 'Clothing', unit: '1 pair', basePrice: 44.0 },
  { id: 'p-hoodie', name: 'Fleece Hoodie', category: 'Clothing', unit: '1 hoodie', basePrice: 34.0 },
  { id: 'p-socks', name: 'Athletic Socks', category: 'Clothing', unit: '6 pk', basePrice: 14.0 },
  // Restaurants
  { id: 'p-burger', name: 'Cheeseburger Combo', category: 'Restaurants', unit: '1 meal', basePrice: 9.49 },
  { id: 'p-pizza', name: 'Large Pepperoni Pizza', category: 'Restaurants', unit: '14 in', basePrice: 15.99 },
  { id: 'p-latte', name: 'Latte', category: 'Restaurants', unit: '16 oz', basePrice: 4.75 },
  { id: 'p-fries', name: 'Large Fries', category: 'Restaurants', unit: '1 order', basePrice: 3.29 },
  { id: 'p-wings', name: 'Chicken Wings', category: 'Restaurants', unit: '10 pc', basePrice: 12.99 },
];

export const products: Product[] = rawProducts.map((p) => ({
  ...p,
  image: PRODUCT_IMAGES[p.id],
}));
