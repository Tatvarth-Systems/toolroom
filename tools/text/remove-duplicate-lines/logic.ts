import {
  isBlank,
  joinLinesLike,
  lineKey,
  splitLines,
  type LineMatch,
} from "../_kit/lines";

/** What the result holds: every line once, only lines that never repeat, or one copy of each repeated line. */
export type DuplicateView = "each-once" | "only-unique" | "only-repeated";

export type DuplicateOptions = LineMatch & {
  view: DuplicateView;
  /** Which copy of a repeated line stays, which decides where it sits in the result. */
  keep: "first" | "last";
  removeBlank: boolean;
};

export const DEFAULT_DUPLICATE_OPTIONS: DuplicateOptions = {
  view: "each-once",
  keep: "first",
  ignoreCase: false,
  trim: true,
  removeBlank: false,
};

/** A line that appears more than once, with the line numbers it is on. */
export type RepeatedLine = { text: string; count: number; lines: number[] };

export type DuplicateResult = {
  text: string;
  /** Lines in the result. */
  kept: number;
  /** Lines taken out, blank lines included. */
  removed: number;
  /** Repeated lines, most frequent first. */
  repeated: RepeatedLine[];
};

type Group = { count: number; first: number; last: number; lines: number[] };

/** Removes repeated lines, or lists only the unique or only the repeated ones, keeping the original order. */
export const removeDuplicateLines = (
  text: string,
  options: DuplicateOptions,
): DuplicateResult => {
  const lines = splitLines(text);
  const keys = lines.map((line) =>
    isBlank(line) ? null : lineKey(line, options),
  );
  const groups = new Map<string, Group>();
  keys.forEach((key, index) => {
    if (key === null) return;
    const group = groups.get(key);
    if (group) {
      group.count++;
      group.last = index;
      group.lines.push(index + 1);
    } else
      groups.set(key, {
        count: 1,
        first: index,
        last: index,
        lines: [index + 1],
      });
  });

  const result = lines.filter((_, index) => {
    const key = keys[index];
    // Blank lines are never duplicates; they stay where they are unless asked to go.
    if (key === null)
      return options.view === "each-once" && !options.removeBlank;
    const group = groups.get(key)!;
    if (options.view === "only-unique") return group.count === 1;
    if (options.view === "only-repeated" && group.count === 1) return false;
    return index === (options.keep === "first" ? group.first : group.last);
  });

  const repeated = [...groups.values()]
    .filter((group) => group.count > 1)
    .sort((a, b) => b.count - a.count || a.first - b.first)
    .map((group) => ({
      text: lines[group.first],
      count: group.count,
      lines: group.lines,
    }));

  return {
    text: joinLinesLike(result, text),
    kept: result.length,
    removed: lines.length - result.length,
    repeated,
  };
};
