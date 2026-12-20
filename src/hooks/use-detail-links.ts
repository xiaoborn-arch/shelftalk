import { useSegments, type Href } from 'expo-router';

/** Tab groups that have their own product/[id] and store/[id] routes. */
type DetailGroup = '(home)' | '(stores)';

/**
 * Links to the Product and Store pages inside the current tab's stack, so
 * Back returns to where the user came from. Outside Home and Stores, links
 * open in the Stores tab.
 */
export function useDetailLinks() {
  const segments = useSegments();
  const group: DetailGroup = segments[0] === '(home)' ? '(home)' : '(stores)';

  const productHref = (id: string, storeId?: string): Href =>
    group === '(home)'
      ? { pathname: '/(home)/product/[id]', params: storeId ? { id, storeId } : { id } }
      : { pathname: '/(stores)/product/[id]', params: storeId ? { id, storeId } : { id } };

  const storeHref = (id: string): Href =>
    group === '(home)'
      ? { pathname: '/(home)/store/[id]', params: { id } }
      : { pathname: '/(stores)/store/[id]', params: { id } };

  return { productHref, storeHref };
}
