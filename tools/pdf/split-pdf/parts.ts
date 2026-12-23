import { safeName, stem } from "../_kit/file-name";
import { writeRanges } from "../_kit/page-ranges";

/** One file to make: its name and the page indexes that go in it. */
export type Part = { name: string; pages: readonly number[] };

/** Writes a list of pages for a file name, e.g. "1-3,7". */
const pagesInName = (pages: readonly number[]): string => {
  const text = writeRanges(pages).replaceAll(" ", "");
  return text.length > 40 ? `${text.slice(0, 40)}-etc` : text;
};

/** Names a part after its pages, e.g. "report-1-3.pdf". */
export const partName = (original: string, pages: readonly number[]): string =>
  `${stem(original)}-${pagesInName(pages)}.pdf`;

/** Makes one part for each group of pages. */
export const partsFromGroups = (
  groups: readonly (readonly number[])[],
  original: string,
): Part[] =>
  groups.map((pages) => ({ name: partName(original, pages), pages }));

/** Cuts a file into parts of the same number of pages; the last one may be shorter. */
export const partsOfLength = (
  count: number,
  length: number,
  original: string,
): Part[] =>
  partsFromGroups(
    Array.from({ length: Math.ceil(count / length) }, (_, part) =>
      Array.from(
        { length: Math.min(length, count - part * length) },
        (_, index) => part * length + index,
      ),
    ),
    original,
  );

/** Cuts a file where its bookmarks lead, naming the parts after them. Pages before the first one form a part too. */
export const partsFromBookmarks = (
  bookmarks: readonly { title: string; page: number }[],
  count: number,
  original: string,
): Part[] => {
  const starts = new Map<number, string>();
  for (const { title, page } of bookmarks)
    if (page >= 0 && page < count && !starts.has(page)) starts.set(page, title);
  if (!starts.size) return [];
  if (!starts.has(0)) starts.set(0, "Start");
  const places = [...starts].sort(([a], [b]) => a - b);
  const digits = String(places.length).length;
  return places.map(([from, title], index) => {
    const to = places[index + 1]?.[0] ?? count;
    const number = String(index + 1).padStart(digits, "0");
    return {
      name: `${number} ${safeName(title) || stem(original)}.pdf`,
      pages: Array.from({ length: to - from }, (_, page) => from + page),
    };
  });
};
