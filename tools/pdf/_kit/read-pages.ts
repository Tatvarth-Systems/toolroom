import type { Report } from "./document";
import type { PageText } from "./page-text";
import type { ReadOptions } from "./read-text";
import type { OpenPdf } from "./types";

/** Reads the text of every page, one after the other. */
export const readPages = async (
  pdf: OpenPdf,
  options: ReadOptions,
  { report, signal }: { report?: Report; signal?: AbortSignal } = {},
): Promise<PageText[]> => {
  // Keeps pdf.js out of the server bundle.
  if (import.meta.env.SSR) return [];
  const { readPageText } = await import("./read-text");
  const pages: PageText[] = [];
  for (let page = 0; page < pdf.sizes.length; page += 1) {
    signal?.throwIfAborted();
    report?.(page, pdf.sizes.length);
    pages.push(await readPageText(pdf.document, page, options));
  }
  return pages;
};
