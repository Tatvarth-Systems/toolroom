import { safeName, stem } from "../_kit/file-name";
import { writeRanges } from "../_kit/page-ranges";

/** Names the new file after the pages in it, e.g. "report-pages-1-3,7", kept short for long lists. */
export const extractSuffix = (pages: readonly number[]): string => {
  const list = writeRanges(pages).replaceAll(" ", "");
  return list && list.length <= 30 ? `pages-${list}` : "pages";
};

/** Puts pages in the order of the original file, unless the typed order should be kept. */
export const orderPages = (
  pages: readonly number[],
  asTyped: boolean,
): number[] => (asTyped ? [...pages] : [...pages].sort((a, b) => a - b));

/** Names the file for a single page, e.g. "report-page-07", so that files sort in page order. */
export const singlePageName = (
  original: string,
  page: number,
  count: number,
): string =>
  `${safeName(stem(original))}-page-${String(page + 1).padStart(String(count).length, "0")}.pdf`;
