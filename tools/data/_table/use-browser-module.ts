"use client";

import { useEffect, useState } from "react";

/**
 * Loads a module after the page opens in the browser, returning null until it arrives. Pair it
 * with a loader that returns null when `import.meta.env.SSR` is true, so Turbopack drops the
 * import from the server bundle and large libraries don't count against the Worker size limit.
 */
export const useBrowserModule = <T>(
  load: () => Promise<T> | null,
): T | null => {
  const [loaded, setLoaded] = useState<{ module: T } | null>(null);
  useEffect(() => {
    let live = true;
    load()?.then((module) => live && setLoaded({ module }));
    return () => {
      live = false;
    };
  }, [load]);
  return loaded?.module ?? null;
};
