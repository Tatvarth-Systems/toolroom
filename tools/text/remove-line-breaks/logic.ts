import { detectLineEnding, isBlank, LINE_BREAK } from "../_kit/lines";

export type BreakMode = "paragraphs" | "all";

export type BreakOptions = {
  /** Keep blank-line paragraph breaks, or join everything into one line. */
  mode: BreakMode;
  /** Put a space where a line break was, or nothing (for languages written without spaces). */
  joinWithSpace: boolean;
  /** Rejoin words split by a hyphen at the end of a line, as in "infor-" + "mation". */
  fixHyphens: boolean;
  /** Keep lines that start with a bullet or a number on their own line. */
  keepListItems: boolean;
  /** Start a new line after a line that ends a sentence when the next one starts with a capital. */
  guessParagraphs: boolean;
  /** Collapse repeated spaces and trim each line before joining. */
  tidySpaces: boolean;
};

export const DEFAULT_BREAK_OPTIONS: BreakOptions = {
  mode: "paragraphs",
  joinWithSpace: true,
  fixHyphens: true,
  keepListItems: true,
  guessParagraphs: false,
  tidySpaces: true,
};

/** A line that starts a list item: a bullet, a dash or a number such as "1." or "2)". */
const LIST_ITEM = /^\s*(?:[•●▪◦*\-–]|\(?\d{1,3}[.)]|[a-z][.)])\s/u;
/** A word broken by a hyphen at the end of a line. */
const HYPHEN_END = /\p{L}-$/u;
const STARTS_LOWER = /^\p{Ll}/u;
const ENDS_SENTENCE = /[.!?:;"”’)]$/u;
const STARTS_SENTENCE = /^["“‘(]?[\p{Lu}\p{N}]/u;

/** Joins the lines of one paragraph, keeping list items and guessed paragraph starts on their own lines. */
const joinParagraph = (
  lines: readonly string[],
  options: BreakOptions,
): string[] => {
  const joined: string[] = [];
  for (const line of lines) {
    const current = joined.at(-1);
    const separate =
      current === undefined ||
      (options.keepListItems && LIST_ITEM.test(line)) ||
      (options.guessParagraphs &&
        ENDS_SENTENCE.test(current) &&
        STARTS_SENTENCE.test(line));
    if (separate) joined.push(line);
    else if (options.fixHyphens && HYPHEN_END.test(current))
      // "infor-" + "mation" is one word; "Jean-" + "Paul" keeps its hyphen.
      joined[joined.length - 1] = STARTS_LOWER.test(line)
        ? current.slice(0, -1) + line
        : current + line;
    else
      joined[joined.length - 1] =
        options.joinWithSpace && current && !current.endsWith(" ")
          ? `${current} ${line}`
          : current + line;
  }
  return joined;
};

/** Removes line breaks inside paragraphs (or everywhere) and reports how many breaks were removed. */
export const removeLineBreaks = (
  text: string,
  options: BreakOptions,
): { text: string; removed: number } => {
  const newline = detectLineEnding(text);
  const lines = text
    .split(LINE_BREAK)
    .map((line) =>
      options.tidySpaces ? line.replace(/[ \t]+/g, " ").trim() : line,
    );

  let result: string;
  if (options.mode === "all") {
    const filled = lines.filter((line) => !isBlank(line));
    result = joinParagraph(filled, {
      ...options,
      keepListItems: false,
      guessParagraphs: false,
    }).join("");
  } else {
    const paragraphs: string[][] = [[]];
    for (const line of lines) {
      if (isBlank(line)) {
        if (paragraphs.at(-1)?.length) paragraphs.push([]);
      } else paragraphs.at(-1)?.push(line);
    }
    result = paragraphs
      .filter((paragraph) => paragraph.length)
      .map((paragraph) => joinParagraph(paragraph, options).join(newline))
      .join(newline + newline);
  }

  const count = (value: string) => value.match(/\r\n|\r|\n/g)?.length ?? 0;
  return { text: result, removed: Math.max(0, count(text) - count(result)) };
};
