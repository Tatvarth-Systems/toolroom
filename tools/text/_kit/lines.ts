/** Helpers for working on text one line at a time. */

/** Matches any line ending: Windows, Unix or old Mac. */
export const LINE_BREAK = /\r\n|\r|\n/;

/**
 * Splits text into lines. A line break at the very end only closes the last line,
 * so "a\nb\n" is two lines, as in a text editor's status bar and `wc -l`.
 */
export const splitLines = (text: string): string[] => {
  if (!text) return [];
  const lines = text.split(LINE_BREAK);
  if (lines.length > 1 && lines.at(-1) === "") lines.pop();
  return lines;
};

/** Returns the line ending the text mostly uses, so a result can be written back the same way. */
export const detectLineEnding = (text: string): "\r\n" | "\n" => {
  const windows = text.match(/\r\n/g)?.length ?? 0;
  const unix = (text.match(/\n/g)?.length ?? 0) - windows;
  return windows > unix ? "\r\n" : "\n";
};

/** True when a line holds nothing but spaces or tabs. */
export const isBlank = (line: string): boolean => !line.trim();

/** Compares text the way people sort lists: "item 2" before "item 10", accents after plain letters. */
export const naturalCollator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
});

/** Rewrites each line of a text and keeps its line breaks exactly as they were. */
export const mapLines = (
  text: string,
  change: (line: string, index: number) => string,
): string =>
  text
    .split(/(\r\n|\r|\n)/)
    .map((part, index) => (index % 2 ? part : change(part, index / 2)))
    .join("");

/** How two lines are judged the same when comparing or removing repeats. */
export type LineMatch = {
  /** Treat "Apple" and "apple" as the same line. */
  ignoreCase: boolean;
  /** Ignore spaces and tabs at the start and end of a line. */
  trim: boolean;
};

/** Returns the key a line is compared by; letters typed in different Unicode forms always count as the same. */
export const lineKey = (line: string, match: LineMatch): string => {
  const composed = line.normalize("NFC");
  const trimmed = match.trim ? composed.trim() : composed;
  return match.ignoreCase ? trimmed.toLocaleLowerCase() : trimmed;
};

/** Joins lines with the line ending the original text used, ending with a line break if the original did. */
export const joinLinesLike = (
  lines: readonly string[],
  original: string,
): string => {
  if (!lines.length) return "";
  const ending = detectLineEnding(original);
  return lines.join(ending) + (/[\r\n]$/.test(original) ? ending : "");
};
