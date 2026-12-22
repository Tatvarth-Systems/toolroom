"use client";

import { useState, useSyncExternalStore } from "react";

/** Follows the address bar, remembering the last hash that belonged to the tool. */
const createHashStore = (prefix: string) => {
  let last = "";
  return {
    subscribe: (onChange: () => void) => {
      window.addEventListener("hashchange", onChange);
      return () => window.removeEventListener("hashchange", onChange);
    },
    read: () => {
      // The page's own links, such as "#faq", replace the hash; those are ignored.
      if (window.location.hash.startsWith(`#${prefix}`))
        last = window.location.hash.slice(1);
      return last;
    },
  };
};

/** Returns a setup carried in the page address after "#", when it starts with the prefix; blank otherwise. */
export const useHash = (prefix: string): string => {
  const [store] = useState(() => createHashStore(prefix));
  return useSyncExternalStore(store.subscribe, store.read, () => "");
};
