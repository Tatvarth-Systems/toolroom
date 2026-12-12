import { useEffect, useState } from "react";

import type { SearchEntry } from "@/catalog";

let request: Promise<SearchEntry[]> | undefined;

/** Fetches /search-index.json once per page load; a failed request is retried on the next call. */
export const loadSearchIndex = (): Promise<SearchEntry[]> => {
  request ??= fetch("/search-index.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json() as Promise<SearchEntry[]>;
    })
    .catch((error: unknown) => {
      request = undefined;
      throw error;
    });
  return request;
};

/** Returns the search index once loaded (null until then); fetches only after `enabled` turns true. */
export const useSearchIndex = (enabled: boolean): SearchEntry[] | null => {
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);

  useEffect(() => {
    if (!enabled || entries) return;
    let cancelled = false;
    loadSearchIndex()
      .then((data) => {
        if (!cancelled) setEntries(data);
      })
      .catch(() => {
        // Offline or blocked: search simply shows no results.
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, entries]);

  return entries;
};
