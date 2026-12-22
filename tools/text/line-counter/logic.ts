import { isBlank, splitLines } from "../_kit/lines";
import { graphemes } from "../_kit/segment";

export type LineInfo = { line: number; text: string; length: number };

export type LineStats = {
  total: number;
  /** Lines with something other than spaces on them. */
  filled: number;
  blank: number;
  /** Distinct filled lines; with `ignoreCase`/`trim`, lines that differ only that way count once. */
  unique: number;
  /** Filled lines that repeat an earlier one. */
  repeated: number;
  longest: LineInfo | null;
  shortest: LineInfo | null;
  /** Average characters on a filled line. */
  averageLength: number;
};

export type LineOptions = {
  /** Treat "Apple" and "apple" as the same line when finding repeats. */
  ignoreCase: boolean;
  /** Ignore spaces at the start and end of a line when finding repeats. */
  trim: boolean;
};

/** Returns the key a line is compared by when looking for repeats. */
const lineKey = (line: string, options: LineOptions): string => {
  const trimmed = options.trim ? line.trim() : line;
  return options.ignoreCase ? trimmed.toLocaleLowerCase() : trimmed;
};

/** Counts total, blank, unique and repeated lines, and finds the longest and shortest. */
export const lineStats = (text: string, options: LineOptions): LineStats => {
  const lines = splitLines(text);
  const seen = new Set<string>();
  let filled = 0;
  let totalLength = 0;
  let longest: LineInfo | null = null;
  let shortest: LineInfo | null = null;

  lines.forEach((line, index) => {
    if (isBlank(line)) return;
    filled++;
    seen.add(lineKey(line, options));
    const info = {
      line: index + 1,
      text: line,
      length: graphemes(line).length,
    };
    totalLength += info.length;
    if (!longest || info.length > longest.length) longest = info;
    if (!shortest || info.length < shortest.length) shortest = info;
  });

  return {
    total: lines.length,
    filled,
    blank: lines.length - filled,
    unique: seen.size,
    repeated: filled - seen.size,
    longest,
    shortest,
    averageLength: filled ? totalLength / filled : 0,
  };
};

export type RepeatedLine = { text: string; count: number; lines: number[] };

/** Lists lines that appear more than once, most frequent first, with the line numbers they are on. */
export const repeatedLines = (
  text: string,
  options: LineOptions,
): RepeatedLine[] => {
  const groups = new Map<string, RepeatedLine>();
  splitLines(text).forEach((line, index) => {
    if (isBlank(line)) return;
    const key = lineKey(line, options);
    const group = groups.get(key);
    if (group) {
      group.count++;
      group.lines.push(index + 1);
    } else groups.set(key, { text: line, count: 1, lines: [index + 1] });
  });
  return [...groups.values()]
    .filter((group) => group.count > 1)
    .sort((a, b) => b.count - a.count || a.lines[0] - b.lines[0]);
};
