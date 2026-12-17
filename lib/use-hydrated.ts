import { useSyncExternalStore } from "react";

/** Nothing to listen to: the answer changes once, when the page hydrates. */
const subscribe = () => () => {};

/** Returns false on the server and during hydration, then true, for parts that need the visitor's browser. */
export const useHydrated = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
