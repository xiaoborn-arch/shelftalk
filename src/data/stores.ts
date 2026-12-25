import type { Store } from '@/types/models';

export const stores: Store[] = [
  { id: 's-freshmart', name: 'No Frills', monogram: 'NF', category: 'Grocery', address: '2450 Eglinton Ave E, Scarborough', hours: '7am – 10pm', distanceKm: 0.8, verified: true, flyerUrl: 'https://www.nofrills.ca/print-flyer' },
  { id: 's-valuefoods', name: 'FreshCo', monogram: 'FC', category: 'Grocery', address: '2650 Lawrence Ave E, Scarborough', hours: '7am – 10pm', distanceKm: 1.4, verified: false, flyerUrl: 'https://freshco.com/flyer/' },
  { id: 's-greenbasket', name: 'Farm Boy', monogram: 'FB', category: 'Grocery', address: '207 Queens Quay W, Toronto', hours: '8am – 9pm', distanceKm: 2.6, verified: true, flyerUrl: 'https://www.farmboy.ca/weekly-flyer-specials/' },
  { id: 's-quickfuel', name: 'Petro-Canada', monogram: 'PC', category: 'Gas', address: '1890 Kennedy Rd, Scarborough', hours: 'Open 24 hours', distanceKm: 0.5, verified: true, flyerUrl: 'https://www.petro-canada.ca/en/personal/promotions' },
  { id: 's-petropoint', name: 'Esso', monogram: 'ES', category: 'Gas', address: '3120 Sheppard Ave E, Scarborough', hours: '5am – 12am', distanceKm: 1.9, verified: false, flyerUrl: 'https://www.esso.ca/en-ca/promotions' },
  { id: 's-megamart', name: 'Walmart', monogram: 'WM', category: 'Retail', address: '1900 Eglinton Ave E, Scarborough', hours: '7am – 11pm', distanceKm: 3.1, verified: true, flyerUrl: 'https://www.walmart.ca/flyer' },
  { id: 's-homehub', name: 'Canadian Tire', monogram: 'CT', category: 'Retail', address: '2150 Lawrence Ave E, Scarborough', hours: '8am – 9pm', distanceKm: 2.2, verified: false, flyerUrl: 'https://www.canadiantire.ca/en/flyer.html' },
  { id: 's-threadline', name: 'Uniqlo', monogram: 'UQ', category: 'Clothing', address: '300 Borough Dr, Scarborough', hours: '10am – 9pm', distanceKm: 1.7, verified: true, flyerUrl: 'https://www.uniqlo.com/ca/en/special-feature/limited-offers' },
  { id: 's-denimdepot', name: 'Old Navy', monogram: 'ON', category: 'Clothing', address: '1800 Sheppard Ave E, Toronto', hours: '10am – 9pm', distanceKm: 2.9, verified: false, flyerUrl: 'https://oldnavy.gapcanada.ca/' },
  { id: 's-burgerbarn', name: 'A&W', monogram: 'AW', category: 'Restaurants', address: '2235 Kingston Rd, Scarborough', hours: '7am – 11pm', distanceKm: 0.9, verified: true, flyerUrl: 'https://web.aw.ca/en/offers' },
  { id: 's-pizzaplanet', name: 'Pizza Pizza', monogram: 'PP', category: 'Restaurants', address: '1755 Markham Rd, Scarborough', hours: '11am – 12am', distanceKm: 1.3, verified: false, flyerUrl: 'https://www.pizzapizza.ca/specials/' },
  { id: 's-javajunction', name: 'Tim Hortons', monogram: 'TH', category: 'Restaurants', address: '2550 Victoria Park Ave, Toronto', hours: '6am – 6pm', distanceKm: 0.4, verified: true, flyerUrl: 'https://www.timhortons.ca/offers' },
];
