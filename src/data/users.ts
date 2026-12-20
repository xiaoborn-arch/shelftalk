import type { User } from '@/types/models';

export const CURRENT_USER_ID = 'u-me';

export const users: User[] = [
  {
    id: 'u-me',
    name: 'Alex Rivera',
    handle: 'alexsaves',
    avatarColor: '#1E9E5A',
    followerIds: ['u-maya', 'u-jordan', 'u-sam'],
    followingIds: ['u-maya', 'u-priya', 'u-leo', 'u-chris'],
    followedStoreIds: ['s-freshmart', 's-quickfuel', 's-threadline', 's-javajunction'],
    followedProductIds: ['p-milk', 'p-eggs', 'p-regular', 'p-coffee', 'p-earbuds'],
  },
  { id: 'u-maya', name: 'Maya Chen', handle: 'mayadeals', avatarColor: '#7C5CFC', followerIds: [], followingIds: [], followedStoreIds: [], followedProductIds: [] },
  { id: 'u-jordan', name: 'Jordan Blake', handle: 'jblake', avatarColor: '#F97316', followerIds: [], followingIds: [], followedStoreIds: [], followedProductIds: [] },
  { id: 'u-priya', name: 'Priya Patel', handle: 'priyashops', avatarColor: '#E5486B', followerIds: [], followingIds: [], followedStoreIds: [], followedProductIds: [] },
  { id: 'u-leo', name: 'Leo Martins', handle: 'leofuel', avatarColor: '#2563EB', followerIds: [], followingIds: [], followedStoreIds: [], followedProductIds: [] },
  { id: 'u-sam', name: 'Sam Okafor', handle: 'samthrifts', avatarColor: '#0EA5A4', followerIds: [], followingIds: [], followedStoreIds: [], followedProductIds: [] },
  { id: 'u-chris', name: 'Chris Novak', handle: 'chrisn', avatarColor: '#A16207', followerIds: [], followingIds: [], followedStoreIds: [], followedProductIds: [] },
  { id: 'u-tess', name: 'Tess Huang', handle: 'tesseats', avatarColor: '#9333EA', followerIds: [], followingIds: [], followedStoreIds: [], followedProductIds: [] },
];
