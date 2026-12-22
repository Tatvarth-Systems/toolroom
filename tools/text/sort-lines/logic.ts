import { randomIndex, shuffle } from "@/tools/developer/_kit/random";

import { isBlank, joinLinesLike, lineKey, splitLines } from "../_kit/lines";
import { countGraphemes } from "../_kit/segment";

export type SortBy = "text" | "number" | "length" | "random" | "reverse";

export type SortOptions = {
  by: SortBy;
  /** Z to A, largest first or longest first. */
  descending: boolean;
  /** "apple" and "Apple" sort as equals; off puts capitals first among otherwise equal lines. */
  ignoreCase: boolean;
  /** Numbers inside text sort by value: "item 2" before "item 10". */
  natural: boolean;
  /** Sort by each line's last word, such as a surname. */
  lastWord: boolean;
  /** Remove spaces and tabs at the start and end of each line. */
  trim: boolean;
  removeBlank: boolean;
  removeDuplicates: boolean;
};

export const DEFAULT_SORT_OPTIONS: SortOptions = {
  by: "text",
  descending: false,
  ignoreCase: true,
  natural: true,
  lastWord: false,
  trim: true,
  removeBlank: true,
  removeDuplicates: false,
};

export type SortResult = {
  text: string;
  lines: number;
  blankRemoved: number;
  duplicatesRemoved: number;
  /** Lines with no number in them, when sorting by number; they go last. */
  withoutNumber: number;
};

/** A number with optional thousands separators in Indian or international style, and decimals. */
const NUMBER = /\d+(?:,\d{2,3})*(?:\.\d+)?/;

/** Reads the first number in a line, such as 1,25,000 or 4.5; a minus sign counts only when it isn't joined to a word. */
export const firstNumber = (line: string): number | undefined => {
  const match = NUMBER.exec(line);
  if (!match) return undefined;
  const value = Number(match[0].replaceAll(",", ""));
  const before = line.slice(0, match.index);
  return /(?:^|[^\p{L}\p{N}])[-\u2212]$/u.test(before) ? -value : value;
};

/** Returns a line's last word, ignoring spaces around it. */
const lastWordOf = (line: string): string =>
  line.trim().split(/\s+/).at(-1) ?? "";

/** Puts lines in the chosen order; ties keep the order they were in. */
const order = (
  lines: readonly string[],
  options: SortOptions,
  pick: (max: number) => number,
): string[] => {
  if (options.by === "random") return shuffle(lines, pick);
  if (options.by === "reverse") return [...lines].reverse();

  const collator = new Intl.Collator(undefined, {
    numeric: options.natural,
    sensitivity: options.ignoreCase ? "accent" : "variant",
    caseFirst: options.ignoreCase ? "false" : "upper",
  });
  const direction = options.descending ? -1 : 1;
  const items = lines.map((line) => ({
    line,
    text: line.trim(),
    word: options.lastWord ? lastWordOf(line) : "",
    number: options.by === "number" ? firstNumber(line) : undefined,
    length: options.by === "length" ? countGraphemes(line.trim()) : 0,
  }));
  type Item = (typeof items)[number];

  /** Compares two lines as text, by last word first when asked. */
  const byText = (a: Item, b: Item): number =>
    (options.lastWord ? collator.compare(a.word, b.word) : 0) ||
    collator.compare(a.text, b.text);

  /** Compares two lines by the chosen key, falling back to text. */
  const compare = (a: Item, b: Item): number => {
    if (options.by === "number") {
      // Lines without a number go last whichever way the list is sorted.
      if (a.number === undefined || b.number === undefined)
        return a.number === b.number
          ? byText(a, b) * direction
          : a.number === undefined
            ? 1
            : -1;
      return (a.number - b.number || byText(a, b)) * direction;
    }
    if (options.by === "length")
      return (a.length - b.length || byText(a, b)) * direction;
    return byText(a, b) * direction;
  };

  return items.sort(compare).map((item) => item.line);
};

/** Sorts the lines of a text, optionally dropping blank and repeated lines first. */
export const sortLines = (
  text: string,
  options: SortOptions,
  pick: (max: number) => number = randomIndex,
): SortResult => {
  let lines = splitLines(text);
  if (options.trim) lines = lines.map((line) => line.trim());

  const total = lines.length;
  if (options.removeBlank) lines = lines.filter((line) => !isBlank(line));
  const blankRemoved = total - lines.length;

  const beforeDuplicates = lines.length;
  if (options.removeDuplicates) {
    const seen = new Set<string>();
    lines = lines.filter((line) => {
      const key = lineKey(line, { ignoreCase: options.ignoreCase, trim: true });
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  const sorted = order(lines, options, pick);
  return {
    text: joinLinesLike(sorted, text),
    lines: sorted.length,
    blankRemoved,
    duplicatesRemoved: beforeDuplicates - lines.length,
    withoutNumber:
      options.by === "number"
        ? sorted.filter((line) => firstNumber(line) === undefined).length
        : 0,
  };
};
