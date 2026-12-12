import { useSyncExternalStore } from "react";

/** Never changes, so the subscription is a no-op. */
const subscribeNever = () => () => {};

/** Returns the search shortcut label for this platform; "⌘K" during SSR and hydration. */
export const useShortcutLabel = () =>
  useSyncExternalStore(
    subscribeNever,
    () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘K" : "Ctrl K"),
    () => "⌘K",
  );
