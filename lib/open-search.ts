const OPEN_SEARCH_EVENT = "toolroom:open-search";

/** Asks the search palette in the header to open, from anywhere on the page. */
export const openSearch = () =>
  window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));

/** Subscribes to open requests; returns the unsubscribe function. */
export const onOpenSearch = (handler: () => void) => {
  window.addEventListener(OPEN_SEARCH_EVENT, handler);
  return () => window.removeEventListener(OPEN_SEARCH_EVENT, handler);
};
