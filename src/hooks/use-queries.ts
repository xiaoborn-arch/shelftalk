import { useSyncExternalStore } from 'react';

import * as Queries from '@/lib/queries';

type QueryApi = typeof Queries;

let snapshot: QueryApi = { ...Queries };
let snapshotRevision = Queries.dataRevision();

function getSnapshot(): QueryApi {
  const revision = Queries.dataRevision();
  if (revision !== snapshotRevision) {
    snapshot = { ...Queries };
    snapshotRevision = revision;
  }
  return snapshot;
}

/**
 * Read data in components: `const q = useQueries(); q.allPosts()`.
 *
 * The returned object changes whenever local data changes (a new post, a
 * vote, a receipt...). Because reads go through it, the component re-renders
 * and the React Compiler re-runs the queries instead of reusing stale results.
 */
export function useQueries(): QueryApi {
  return useSyncExternalStore(Queries.subscribeToData, getSnapshot, getSnapshot);
}
