import type { Post } from '@/types/models';

const BASE_MS = Date.now();
const hoursAgo = (h: number) => new Date(BASE_MS - h * 3_600_000).toISOString();

/** Timestamps are anchored relative to startup so new posts always appear newest on any device clock. */
export const posts: Post[] = [
  {
    id: 'post-1', userId: 'u-maya', storeId: 's-freshmart', createdAt: hoursAgo(2.75), upvotes: 48, flags: 0,
    text: 'Eggs dropped to $2.79 at No Frills this morning. Cheapest I have seen all month!',
    replies: [
      { id: 'r-1a', userId: 'u-jordan', text: 'Confirmed, just grabbed two dozen.', createdAt: hoursAgo(2), upvotes: 12, replies: [
        { id: 'r-1a1', userId: 'u-maya', text: 'Nice! Self-checkout line was shorter too.', createdAt: hoursAgo(1.7), upvotes: 3, replies: [] },
      ] },
      { id: 'r-1b', userId: 'u-priya', text: 'Is that the store brand or name brand?', createdAt: hoursAgo(1.3), upvotes: 2, replies: [] },
    ],
  },
  {
    id: 'post-2', userId: 'u-leo', storeId: 's-quickfuel', createdAt: hoursAgo(4.5), upvotes: 61, flags: 1,
    text: 'Regular is $1.49/L at Petro-Canada on Kennedy Rd. Esso is still at $1.59/L.',
    replies: [
      { id: 'r-2a', userId: 'u-sam', text: 'Filled up last night at $1.53/L, so it keeps dropping.', createdAt: hoursAgo(3.9), upvotes: 7, replies: [] },
    ],
  },
  {
    id: 'post-3', userId: 'u-sam', storeId: 's-threadline', createdAt: hoursAgo(17.25), upvotes: 33, flags: 0,
    text: 'Uniqlo has hoodies 40% off through Sunday. The sizes are going fast.',
    replies: [],
  },
  {
    id: 'post-4', userId: 'u-priya', storeId: 's-megamart', createdAt: hoursAgo(20.8), upvotes: 27, flags: 0,
    text: 'Walmart price-matched wireless earbuds with Canadian Tire for me. Bring the flyer.',
    replies: [
      { id: 'r-4a', userId: 'u-chris', text: 'Did they need a printed copy or was the app OK?', createdAt: hoursAgo(20), upvotes: 4, replies: [
        { id: 'r-4a1', userId: 'u-priya', text: 'The app was fine.', createdAt: hoursAgo(19.8), upvotes: 5, replies: [] },
      ] },
    ],
  },
  {
    id: 'post-5', userId: 'u-tess', storeId: 's-burgerbarn', createdAt: hoursAgo(23.7), upvotes: 19, flags: 0,
    text: 'A&W combo is $7.99 on Tuesdays if you order in the app.',
    replies: [],
  },
  {
    id: 'post-6', userId: 'u-jordan', storeId: 's-valuefoods', createdAt: hoursAgo(40), upvotes: 15, flags: 3,
    text: 'FreshCo milk is $2.49. Pretty sure this is a pricing error, so go soon.',
    replies: [
      { id: 'r-6a', userId: 'u-maya', text: 'It rang up at $3.79 for me today. Flagging.', createdAt: hoursAgo(27), upvotes: 9, replies: [] },
    ],
  },
  {
    id: 'post-7', userId: 'u-chris', storeId: 's-javajunction', createdAt: hoursAgo(51.8), upvotes: 22, flags: 0,
    text: 'Tim Hortons gives a reusable cup discount on lattes when you bring your own mug.',
    replies: [],
  },
  {
    id: 'post-8', userId: 'u-maya', storeId: 's-greenbasket', createdAt: hoursAgo(66.5), upvotes: 11, flags: 0,
    text: 'Farm Boy marks down bakery bread 50% after 7pm.',
    replies: [
      { id: 'r-8a', userId: 'u-tess', text: 'Can confirm, sourdough was $2.', createdAt: hoursAgo(64.25), upvotes: 3, replies: [] },
    ],
  },
  {
    id: 'post-9', userId: 'u-leo', storeId: 's-petropoint', createdAt: hoursAgo(77), upvotes: 8, flags: 0,
    text: 'Esso car wash is free with a fill-up promo this week.',
    replies: [],
  },
  {
    id: 'post-10', userId: 'u-sam', storeId: 's-denimdepot', createdAt: hoursAgo(93.6), upvotes: 14, flags: 0,
    text: 'Old Navy: buy one pair of jeans, get one half off. Stacks with the student discount.',
    replies: [],
  },
  {
    id: 'post-11', userId: 'u-priya', storeId: 's-homehub', createdAt: hoursAgo(97), upvotes: 9, flags: 0,
    text: 'Canadian Tire has 8-pack AA batteries at $5.99, below Walmart right now.',
    replies: [],
  },
  {
    id: 'post-12', userId: 'u-tess', storeId: 's-pizzaplanet', createdAt: hoursAgo(112.3), upvotes: 25, flags: 0,
    text: 'Pizza Pizza large pepperoni is $11.99 for walk-in pickup on Mondays.',
    replies: [
      { id: 'r-12a', userId: 'u-jordan', text: 'Works on any day if you order through the app.', createdAt: hoursAgo(111.5), upvotes: 6, replies: [] },
    ],
  },
  {
    id: 'post-13', userId: 'u-jordan', storeId: 's-freshmart', createdAt: hoursAgo(145.75), upvotes: 17, flags: 0,
    text: 'No Frills PC Optimum points stack nicely with Petro-Canada fuel savings nearby.',
    replies: [],
  },
  {
    id: 'post-14', userId: 'u-chris', storeId: 's-megamart', createdAt: hoursAgo(163.2), upvotes: 6, flags: 0,
    text: 'Laundry detergent is cheaper at Walmart than FreshCo by almost $2.',
    replies: [],
  },
  {
    id: 'post-15', userId: 'u-maya', storeId: 's-threadline', createdAt: hoursAgo(191), upvotes: 10, flags: 0,
    text: 'Uniqlo clearance rack is in the back left corner. Tees are $5.',
    replies: [],
  },
];
