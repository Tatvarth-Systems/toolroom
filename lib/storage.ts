import { useSyncExternalStore } from "react";

import { parseSlugList, pushRecentSlug, toggleSlug } from "./slug-list";

const FAVORITES_KEY = "toolroom-favorites";
const RECENTS_KEY = "toolroom-recents";
const MAX_RECENTS = 12;
const EMPTY: readonly string[] = [];

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: string[] }>();

/** Subscribes to list changes from this tab and from other tabs (via the storage event). */
const subscribe = (callback: () => void) => {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
};

/** Reads a slug list from localStorage, returning the same array until the stored value changes. */
const readList = (key: string): readonly string[] => {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    // Storage blocked (private mode, disabled cookies): behave as empty.
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value;
  const value = parseSlugList(raw);
  cache.set(key, { raw, value });
  return value;
};

/** Saves a slug list and notifies subscribers in this tab. */
const writeList = (key: string, value: readonly string[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage blocked or full: the change just won't persist.
  }
  listeners.forEach((listener) => listener());
};

/** Subscribes a component to a stored slug list; renders [] on the server and during hydration. */
const useSlugList = (key: string): readonly string[] =>
  useSyncExternalStore(
    subscribe,
    () => readList(key),
    () => EMPTY,
  );

/** Returns the visitor's favorite tool slugs, newest first. Stored only in this browser. */
export const useFavorites = () => useSlugList(FAVORITES_KEY);

/** Returns the visitor's recently opened tool slugs, newest first. Stored only in this browser. */
export const useRecents = () => useSlugList(RECENTS_KEY);

/** Adds or removes a tool from favorites. */
export const toggleFavorite = (slug: string) =>
  writeList(FAVORITES_KEY, toggleSlug(readList(FAVORITES_KEY), slug));

/** Records that a tool was opened, for the "Recently used" list. */
export const recordRecent = (slug: string) =>
  writeList(
    RECENTS_KEY,
    pushRecentSlug(readList(RECENTS_KEY), slug, MAX_RECENTS),
  );
