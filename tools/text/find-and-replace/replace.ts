/** Builds the search pattern and replacement for one find-and-replace rule. */

export type ReplaceOptions = {
  matchCase: boolean;
  /** Match only whole words, in any script: "cat" doesn't match inside "category". */
  wholeWord: boolean;
  /** Treat Find as a regular expression and allow $1, $<name> and $& in Replace. */
  regex: boolean;
  /** When ignoring case, give each replacement the capitals of the text it replaces. */
  keepCapitals: boolean;
};

/** Letters, marks, digits and underscore: what a match may not touch on either side in whole-word mode. */
const WORD_CHAR = "[\\p{L}\\p{M}\\p{N}_]";

/** Escapes characters that have a meaning in regular expressions. */
const escapeRegex = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** Turns \n, \t and \\ typed in a box into a line break, a tab and a backslash. */
export const readEscapes = (text: string): string =>
  text.replace(/\\([nt\\])/g, (_, char: string) =>
    char === "n" ? "\n" : char === "t" ? "\t" : "\\",
  );

/** Turns plain Find text into a pattern; \n matches any kind of line break. */
const plainPattern = (find: string): string =>
  find
    .split(/(\\[nt\\])/)
    .map((part, index) =>
      index % 2
        ? part === "\\n"
          ? "(?:\\r\\n|\\r|\\n)"
          : part === "\\t"
            ? "\\t"
            : "\\\\"
        : escapeRegex(part),
    )
    .join("");

/** Builds the regular expression for a rule, or explains why its pattern isn't valid. */
export const buildPattern = (
  find: string,
  options: ReplaceOptions,
): { ok: true; regex: RegExp } | { ok: false; error: string } => {
  let source = options.regex ? find : plainPattern(find);
  if (options.wholeWord)
    source = `(?<!${WORD_CHAR})(?:${source})(?!${WORD_CHAR})`;
  const flags = `gu${options.matchCase ? "" : "i"}${options.regex ? "m" : ""}`;
  try {
    return { ok: true, regex: new RegExp(source, flags) };
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : "";
    // Browsers repeat the whole pattern before the useful part.
    return {
      ok: false,
      error: `Not a valid pattern: ${message.split(": ").at(-1)}`,
    };
  }
};

/** Fills $1, $<name>, $&, $` , $' and $$ in a regex replacement, as String.replace does. */
export const expandReplacement = (
  template: string,
  match: string,
  captures: readonly (string | undefined)[],
  groups: Record<string, string | undefined> | undefined,
  before: string,
  after: string,
): string =>
  template.replace(
    /\$(\$|&|`|'|\d{1,2}|<([^>]*)>)/g,
    (token, code: string, name?: string) => {
      if (code === "$") return "$";
      if (code === "&") return match;
      if (code === "`") return before;
      if (code === "'") return after;
      if (name !== undefined) return groups ? (groups[name] ?? "") : token;
      // $12 means group 12 if it exists, otherwise group 1 followed by "2".
      const two = Number(code);
      if (code.length === 2 && two >= 1 && two <= captures.length)
        return captures[two - 1] ?? "";
      const one = Number(code[0]);
      if (one >= 1 && one <= captures.length)
        return (captures[one - 1] ?? "") + code.slice(1);
      return token;
    },
  );

/** True when a word starts with a capital letter. */
const startsUpper = (word: string): boolean => {
  const first = word.match(/\p{L}/u)?.[0];
  return Boolean(first && first !== first.toLocaleLowerCase());
};

/** Gives a replacement the capitals of the text it replaces: all capitals, every word capitalised, a first capital, or as typed. */
export const matchCapitals = (replacement: string, found: string): string => {
  const letters = found.replace(/[^\p{L}]/gu, "");
  if (!letters) return replacement;
  if (
    letters.length > 1 &&
    letters === letters.toLocaleUpperCase() &&
    letters !== letters.toLocaleLowerCase()
  )
    return replacement.toLocaleUpperCase();
  const words = found.split(/\s+/).filter((word) => /\p{L}/u.test(word));
  if (words.length > 1 && words.every(startsUpper))
    return replacement.replace(
      /(^|\s)(\p{L})/gu,
      (_, space: string, letter: string) => space + letter.toLocaleUpperCase(),
    );
  if (startsUpper(found))
    return replacement.charAt(0).toLocaleUpperCase() + replacement.slice(1);
  return replacement;
};
