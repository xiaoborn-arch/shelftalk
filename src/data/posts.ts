import type { Post } from '@/types/models';

/** Timestamps are relative to MOCK_TODAY (2026-12-20). */
export const posts: Post[] = [
  {
    id: 'post-1', userId: 'u-maya', storeId: 's-freshmart', createdAt: '2026-12-20T09:15:00Z', upvotes: 48, flags: 0,
    text: 'Eggs dropped to $2.79 at FreshMart this morning. Cheapest I have seen all month!',
    replies: [
      { id: 'r-1a', userId: 'u-jordan', text: 'Confirmed, just grabbed two dozen.', createdAt: '2026-12-20T10:02:00Z', upvotes: 12, replies: [
        { id: 'r-1a1', userId: 'u-maya', text: 'Nice! Self-checkout line was shorter too.', createdAt: '2026-12-20T10:20:00Z', upvotes: 3, replies: [] },
      ] },
      { id: 'r-1b', userId: 'u-priya', text: 'Is that the store brand or name brand?', createdAt: '2026-12-20T10:40:00Z', upvotes: 2, replies: [] },
    ],
  },
  {
    id: 'post-2', userId: 'u-leo', storeId: 's-quickfuel', createdAt: '2026-12-20T07:30:00Z', upvotes: 61, flags: 1,
    text: 'Regular is $3.09 at QuickFuel on Highway 9. PetroPoint is still at $3.35.',
    replies: [
      { id: 'r-2a', userId: 'u-sam', text: 'Filled up last night at $3.15, so it keeps dropping.', createdAt: '2026-12-20T08:05:00Z', upvotes: 7, replies: [] },
    ],
  },
  {
    id: 'post-3', userId: 'u-sam', storeId: 's-threadline', createdAt: '2026-12-19T18:45:00Z', upvotes: 33, flags: 0,
    text: 'Threadline has hoodies 40% off through Sunday. The sizes are going fast.',
    replies: [],
  },
  {
    id: 'post-4', userId: 'u-priya', storeId: 's-megamart', createdAt: '2026-12-19T15:10:00Z', upvotes: 27, flags: 0,
    text: 'MegaMart price-matched wireless earbuds with HomeHub for me. Bring the HomeHub flyer.',
    replies: [
      { id: 'r-4a', userId: 'u-chris', text: 'Did they need a printed copy or was the app OK?', createdAt: '2026-12-19T16:00:00Z', upvotes: 4, replies: [
        { id: 'r-4a1', userId: 'u-priya', text: 'The app was fine.', createdAt: '2026-12-19T16:12:00Z', upvotes: 5, replies: [] },
      ] },
    ],
  },
  {
    id: 'post-5', userId: 'u-tess', storeId: 's-burgerbarn', createdAt: '2026-12-19T12:20:00Z', upvotes: 19, flags: 0,
    text: 'Burger Barn combo is $7.99 on Tuesdays if you order in the app.',
    replies: [],
  },
  {
    id: 'post-6', userId: 'u-jordan', storeId: 's-valuefoods', createdAt: '2026-12-18T20:00:00Z', upvotes: 15, flags: 3,
    text: 'Value Foods milk is $2.49. Pretty sure this is a pricing error, so go soon.',
    replies: [
      { id: 'r-6a', userId: 'u-maya', text: 'It rang up at $3.79 for me today. Flagging.', createdAt: '2026-12-19T09:00:00Z', upvotes: 9, replies: [] },
    ],
  },
  {
    id: 'post-7', userId: 'u-chris', storeId: 's-javajunction', createdAt: '2026-12-18T08:10:00Z', upvotes: 22, flags: 0,
    text: 'Java Junction gives a free latte refill if you bring your own cup.',
    replies: [],
  },
  {
    id: 'post-8', userId: 'u-maya', storeId: 's-greenbasket', createdAt: '2026-12-17T17:30:00Z', upvotes: 11, flags: 0,
    text: 'Green Basket marks down bakery bread 50% after 7pm.',
    replies: [
      { id: 'r-8a', userId: 'u-tess', text: 'Can confirm, sourdough was $2.', createdAt: '2026-12-17T19:45:00Z', upvotes: 3, replies: [] },
    ],
  },
  {
    id: 'post-9', userId: 'u-leo', storeId: 's-petropoint', createdAt: '2026-12-17T07:00:00Z', upvotes: 8, flags: 0,
    text: 'PetroPoint car wash is free with a 10 gallon fill-up this week.',
    replies: [],
  },
  {
    id: 'post-10', userId: 'u-sam', storeId: 's-denimdepot', createdAt: '2026-12-16T14:25:00Z', upvotes: 14, flags: 0,
    text: 'Denim Depot: buy one pair of jeans, get one half off. Stacks with the student discount.',
    replies: [],
  },
  {
    id: 'post-11', userId: 'u-priya', storeId: 's-homehub', createdAt: '2026-12-16T11:00:00Z', upvotes: 9, flags: 0,
    text: 'HomeHub has 8-pack AA batteries at $5.99, below MegaMart right now.',
    replies: [],
  },
  {
    id: 'post-12', userId: 'u-tess', storeId: 's-pizzaplanet', createdAt: '2026-12-15T19:40:00Z', upvotes: 25, flags: 0,
    text: 'Pizza Planet large pepperoni is $11.99 for carry-out on Mondays.',
    replies: [
      { id: 'r-12a', userId: 'u-jordan', text: 'Works on any day if you use code CARRY.', createdAt: '2026-12-15T20:30:00Z', upvotes: 6, replies: [] },
    ],
  },
  {
    id: 'post-13', userId: 'u-jordan', storeId: 's-freshmart', createdAt: '2026-12-14T10:15:00Z', upvotes: 17, flags: 0,
    text: 'FreshMart rewards gives 10¢ off per gallon at QuickFuel when you spend $50.',
    replies: [],
  },
  {
    id: 'post-14', userId: 'u-chris', storeId: 's-megamart', createdAt: '2026-12-13T16:50:00Z', upvotes: 6, flags: 0,
    text: 'Laundry detergent is cheaper at MegaMart than Value Foods by almost $2.',
    replies: [],
  },
  {
    id: 'post-15', userId: 'u-maya', storeId: 's-threadline', createdAt: '2026-12-12T13:05:00Z', upvotes: 10, flags: 0,
    text: 'Threadline clearance rack is in the back left corner. Tees are $5.',
    replies: [],
  },
];
