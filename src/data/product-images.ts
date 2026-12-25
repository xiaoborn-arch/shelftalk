import type { ImageSourcePropType } from 'react-native';

/**
 * Local bundled thumbnails for hero products.
 * Products without an entry here cleanly fall back to the colored category icon badge.
 */
export const PRODUCT_IMAGES: Partial<Record<string, ImageSourcePropType>> = {
  'p-milk': require('../../assets/images/products/whole-milk.jpg'),
  'p-eggs': require('../../assets/images/products/large-eggs.jpg'),
  'p-coffee': require('../../assets/images/products/ground-coffee.jpg'),
  'p-bread': require('../../assets/images/products/whole-wheat-bread.jpg'),
  'p-chicken': require('../../assets/images/products/chicken-breast.jpg'),
  'p-detergent': require('../../assets/images/products/laundry-detergent.jpg'),
  'p-batteries': require('../../assets/images/products/aa-batteries.jpg'),
  'p-hoodie': require('../../assets/images/products/fleece-hoodie.jpg'),
  'p-burger': require('../../assets/images/products/cheeseburger-combo.jpg'),
  'p-latte': require('../../assets/images/products/latte.jpg'),
};
