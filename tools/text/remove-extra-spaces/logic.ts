import { mapLines } from "../_kit/lines";

export type BlankLines = "keep" | "single" | "remove";

export type SpaceOptions = {
  /** Turn runs of spaces and tabs inside a line into one space. */
  collapse: boolean;
  /** Remove spaces and tabs at the start and end of each line. */
  trim: boolean;
  /** Turn no-break, thin and other special spaces into ordinary ones. */
  specialSpaces: boolean;
  /** Remove a space before , . ; : ! ? and closing brackets. */
  beforePunctuation: boolean;
  blankLines: BlankLines;
};

export const DEFAULT_SPACE_OPTIONS: SpaceOptions = {
  collapse: true,
  trim: true,
  specialSpaces: true,
  beforePunctuation: false,
  blankLines: "single",
};

/** Space characters other than the ordinary space and tab, including no-break and zero-width-free typographic spaces. */
const SPECIAL_SPACES = /[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g;

/** Tidies one line according to the options. */
const tidyLine = (line: string, options: SpaceOptions): string => {
  let result = options.specialSpaces ? line.replace(SPECIAL_SPACES, " ") : line;
  if (options.trim) result = result.replace(/^[ \t]+|[ \t]+$/g, "");
  if (options.collapse) {
    // Indentation is kept when lines aren't trimmed; only the spaces after it are collapsed.
    const indent = result.match(/^[ \t]*/)?.[0] ?? "";
    result = indent + result.slice(indent.length).replace(/[ \t]{2,}|\t/g, " ");
  }
  if (options.beforePunctuation)
    result = result.replace(/[ \t]+(?=[,.;:!?)\]}])/g, "");
  return result;
};

const BREAK = String.raw`(?:\r\n|\r|\n)`;
/** Two or more blank lines in a row (three or more line breaks with only spaces between). */
const BLANK_RUN = new RegExp(`${BREAK}(?:[ \\t]*${BREAK}){2,}`, "g");
/** One or more blank lines in a row. */
const ANY_BLANKS = new RegExp(`${BREAK}(?:[ \\t]*${BREAK})+`, "g");
const LEADING_BLANKS = new RegExp(`^(?:[ \\t]*${BREAK})+`);
const TRAILING_BLANKS = new RegExp(`(?:${BREAK}[ \\t]*)+$`);

/** Returns the first line break in a stretch of text, to write new breaks in the same style. */
const firstBreak = (run: string): string =>
  run.match(/\r\n|\r|\n/)?.[0] ?? "\n";

/** Removes blank lines, or squeezes several in a row down to one. */
const tidyBlankLines = (text: string, mode: BlankLines): string => {
  if (mode === "single")
    return text.replace(BLANK_RUN, (run) => firstBreak(run).repeat(2));
  if (mode === "remove")
    return text.replace(ANY_BLANKS, firstBreak).replace(LEADING_BLANKS, "");
  return text;
};

/** Removes extra spaces and blank lines, and reports how many characters went. */
export const removeExtraSpaces = (
  text: string,
  options: SpaceOptions,
): { text: string; removed: number } => {
  let result = tidyBlankLines(
    mapLines(text, (line) => tidyLine(line, options)),
    options.blankLines,
  );
  // Trimming also drops blank lines before the first and after the last line of text.
  if (options.trim)
    result = result.replace(LEADING_BLANKS, "").replace(TRAILING_BLANKS, "");
  return { text: result, removed: [...text].length - [...result].length };
};
