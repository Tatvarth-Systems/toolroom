import { useSyncExternalStore } from "react";

/** Ticks once a second. */
const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
};

/** Returns the current Unix time in seconds, updated every second; 0 while rendering on the server. */
export const useNow = (): number =>
  useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 1000),
    () => 0,
  );
