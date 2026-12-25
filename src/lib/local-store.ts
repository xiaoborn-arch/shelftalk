/**
 * Everything the user creates on this device: posts, replies, votes, flags,
 * follows and receipts. It's kept in memory and saved to AsyncStorage.
 *
 * Only `lib/queries.ts` reads or writes this. Screens go through queries,
 * so the Phase 5 backend swap replaces this file without touching screens.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Post, Receipt } from '@/types/models';

/** A reply the user wrote. `parentId` is set when it answers another reply. */
export type LocalReply = {
  id: string;
  postId: string;
  parentId?: string;
  userId: string;
  text: string;
  createdAt: string;
};

export type LocalState = {
  version: 1;
  posts: Post[];
  replies: LocalReply[];
  /** Ids of posts and replies the user upvoted. */
  upvoted: string[];
  /** Ids of posts the user flagged as wrong. */
  flagged: string[];
  /** `null` means "not changed yet": use the mock user's follows. */
  followedStoreIds: string[] | null;
  followedProductIds: string[] | null;
  receipts: Receipt[];
  onboardingComplete: boolean;
  profileName: string | null;
  postalCode: string | null;
};

const STORAGE_KEY = 'shelftalk/local-data/v1';

export const EMPTY_STATE: LocalState = {
  version: 1,
  posts: [],
  replies: [],
  upvoted: [],
  flagged: [],
  followedStoreIds: null,
  followedProductIds: null,
  receipts: [],
  onboardingComplete: false,
  profileName: null,
  postalCode: null,
};

let state: LocalState = EMPTY_STATE;
let revision = 0;
let hydrated = false;
const listeners = new Set<() => void>();

function notify() {
  revision++;
  for (const listener of listeners) listener();
}

export function getLocalState(): LocalState {
  return state;
}

/** Increases on every change, so callers can tell when to re-read. */
export function getRevision(): number {
  return revision;
}

export function isHydrated(): boolean {
  return hydrated;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function persist() {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch((error: unknown) => {
    console.warn('ShelfTalk: could not save local data', error);
  });
}

export function updateLocalState(recipe: (current: LocalState) => LocalState) {
  state = recipe(state);
  notify();
  persist();
}

export function resetLocalState() {
  state = EMPTY_STATE;
  notify();
  AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
}

/** Load saved data once at startup. Bad or missing data starts fresh. */
export async function hydrateLocalState(): Promise<void> {
  if (hydrated) return;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<LocalState>;
      if (saved?.version === 1) state = { ...EMPTY_STATE, ...saved };
    }
  } catch (error) {
    console.warn('ShelfTalk: could not load local data', error);
  }
  hydrated = true;
  notify();
}

/** Unique id for things created on this device. */
export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
