import { useSegments, type Href } from 'expo-router';

/** Every tab group has its own product/[id], store/[id] and post/[id] routes. */
const GROUPS = ['(home)', '(community)', '(scan)', '(stores)', '(profile)'] as const;
type TabGroup = (typeof GROUPS)[number];

const isTabGroup = (segment: string | undefined): segment is TabGroup =>
  (GROUPS as readonly (string | undefined)[]).includes(segment);

/**
 * Links to the Product, Store and Post pages inside the current tab's stack,
 * so Back returns to where the user came from.
 */
export function useDetailLinks() {
  const segments = useSegments();
  const first = segments[0];
  const group: TabGroup = isTabGroup(first) ? first : '(stores)';

  const productHref = (id: string, storeId?: string): Href => ({
    pathname: `/${group}/product/[id]`,
    params: storeId ? { id, storeId } : { id },
  });

  const storeHref = (id: string): Href => ({
    pathname: `/${group}/store/[id]`,
    params: { id },
  });

  const postHref = (id: string, reply?: boolean): Href => ({
    pathname: `/${group}/post/[id]`,
    params: reply ? { id, reply: '1' } : { id },
  });

  return { productHref, storeHref, postHref };
}
