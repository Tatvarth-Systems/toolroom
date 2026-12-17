/**
 * Carries a document from one tool to the next in memory, so converting a quotation into an invoice
 * stores nothing on the device. It is gone as soon as the page is reloaded.
 */
let waiting: { slug: string; draft: object } | undefined;

/** Leaves a draft for another tool to pick up when it opens. */
export const handOver = (slug: string, draft: object) => {
  waiting = { slug, draft };
};

/** Looks at the draft waiting for a tool, leaving it in place because React may ask twice. */
export const peekHandover = (slug: string): object | undefined =>
  waiting?.slug === slug ? waiting.draft : undefined;

/** Clears a tool's waiting draft once it is on screen. */
export const clearHandover = (slug: string) => {
  if (waiting?.slug === slug) waiting = undefined;
};
