import type { Store } from '@/types/models';

export const stores: Store[] = [
  { id: 's-freshmart', name: 'FreshMart', category: 'Grocery', address: '120 Market St', hours: '7am – 10pm', distanceMiles: 0.8, verified: true },
  { id: 's-valuefoods', name: 'Value Foods', category: 'Grocery', address: '45 Elm Ave', hours: '6am – 11pm', distanceMiles: 1.4, verified: false },
  { id: 's-greenbasket', name: 'Green Basket Co-op', category: 'Grocery', address: '9 Orchard Rd', hours: '8am – 9pm', distanceMiles: 2.6, verified: true },
  { id: 's-quickfuel', name: 'QuickFuel', category: 'Gas', address: '300 Highway 9', hours: 'Open 24 hours', distanceMiles: 0.5, verified: true },
  { id: 's-petropoint', name: 'PetroPoint', category: 'Gas', address: '88 Lakeview Dr', hours: '5am – 12am', distanceMiles: 1.9, verified: false },
  { id: 's-megamart', name: 'MegaMart', category: 'Retail', address: '1 Commerce Blvd', hours: '7am – 11pm', distanceMiles: 3.1, verified: true },
  { id: 's-homehub', name: 'HomeHub', category: 'Retail', address: '560 Pine St', hours: '9am – 9pm', distanceMiles: 2.2, verified: false },
  { id: 's-threadline', name: 'Threadline', category: 'Clothing', address: '22 Fashion Way', hours: '10am – 9pm', distanceMiles: 1.7, verified: true },
  { id: 's-denimdepot', name: 'Denim Depot', category: 'Clothing', address: '410 Main St', hours: '10am – 8pm', distanceMiles: 2.9, verified: false },
  { id: 's-burgerbarn', name: 'Burger Barn', category: 'Restaurants', address: '75 River Rd', hours: '11am – 11pm', distanceMiles: 0.9, verified: true },
  { id: 's-pizzaplanet', name: 'Pizza Planet', category: 'Restaurants', address: '18 Oak Ct', hours: '11am – 12am', distanceMiles: 1.3, verified: false },
  { id: 's-javajunction', name: 'Java Junction', category: 'Restaurants', address: '5 Station Sq', hours: '6am – 6pm', distanceMiles: 0.4, verified: true },
];
