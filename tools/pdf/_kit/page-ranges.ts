import { failure, success, type Result } from "@/tools/developer/_kit/result";

/** Reads one part of a range list, such as "7", "2-5", "10-" or "last", as page numbers from 1. */
const readPart = (part: string, count: number): number[] | string => {
  const match = /^(\d+|last|end)?\s*(-|–|—|to|\.\.)?\s*(\d+|last|end)?$/i.exec(
    part,
  );
  if (!match || (!match[1] && !match[3]))
    return `“${part}” isn't a page or a range. Write pages like 1-3, 7, 10-.`;
  /** Turns "last" or digits into a number. */
  const read = (text: string | undefined, fallback: number): number =>
    text === undefined ? fallback : /^\d/.test(text) ? Number(text) : count;
  const from = read(match[1], 1);
  const to = match[2] ? read(match[3], count) : from;
  const wrong = [from, to].find((page) => page < 1 || page > count);
  if (wrong !== undefined)
    return `There is no page ${wrong}. This file has ${count} ${count === 1 ? "page" : "pages"}.`;
  const step = from <= to ? 1 : -1;
  return Array.from(
    { length: Math.abs(to - from) + 1 },
    (_, index) => from + index * step,
  );
};

/** Reads "1-3, 7, 10-" as groups of page indexes from 0, one group for each part. */
export const readRangeGroups = (
  text: string,
  count: number,
): Result<number[][]> => {
  const parts = text
    .split(/[,;\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const groups: number[][] = [];
  for (const part of parts) {
    const pages = readPart(part, count);
    if (typeof pages === "string") return failure(pages);
    groups.push(pages.map((page) => page - 1));
  }
  return success(groups);
};

/** Reads "1-3, 7, 10-" as page indexes from 0, each once, in the order written. */
export const readRanges = (text: string, count: number): Result<number[]> => {
  const groups = readRangeGroups(text, count);
  return groups.ok ? success([...new Set(groups.value.flat())]) : groups;
};

/** Writes page indexes from 0 as a short list, e.g. [0, 1, 2, 6] → "1-3, 7". */
export const writeRanges = (pages: Iterable<number>): string => {
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let start = 0; start < sorted.length;) {
    let end = start;
    while (sorted[end + 1] === sorted[end] + 1) end += 1;
    const [from, to] = [sorted[start] + 1, sorted[end] + 1];
    parts.push(from === to ? `${from}` : `${from}-${to}`);
    start = end + 1;
  }
  return parts.join(", ");
};
