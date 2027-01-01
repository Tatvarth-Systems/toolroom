import { mapLines } from "../_kit/lines";

export type TitleStyle = "chicago" | "apa" | "ap" | "mla";

const ARTICLES = new Set(["a", "an", "the"]);
const CONJUNCTIONS = new Set(["and", "but", "for", "nor", "or", "so", "yet"]);
/** APA's own list of short conjunctions also names "if". */
const APA_MINOR = new Set(["if"]);
/** Chicago lowercases only these five conjunctions; "so" and "yet" are capitalised. */
const CHICAGO_CONJUNCTIONS = new Set(["and", "but", "for", "nor", "or"]);
const PREPOSITIONS = new Set(
  "about above across after against along amid among around as at before behind below beneath beside besides between beyond but by concerning despite down during except for from in inside into like near of off on onto opposite out outside over past per regarding since than through throughout till to toward towards under underneath unlike until up upon versus via with within without".split(
    " ",
  ),
);

/** True when a style writes this word in lower case in the middle of a title. */
export const isMinorWord = (word: string, style: TitleStyle): boolean => {
  const lower = word.toLowerCase();
  if (ARTICLES.has(lower)) return true;
  switch (style) {
    case "chicago":
      // Since the 18th edition (2024), prepositions of five letters or more are capitalised.
      return (
        CHICAGO_CONJUNCTIONS.has(lower) ||
        (lower.length <= 4 && PREPOSITIONS.has(lower))
      );
    case "mla":
      return CONJUNCTIONS.has(lower) || PREPOSITIONS.has(lower);
    case "apa":
    case "ap":
      // Both lowercase only short words: conjunctions and prepositions of up to three letters.
      return (
        (style === "apa" && APA_MINOR.has(lower)) ||
        (lower.length <= 3 &&
          (CONJUNCTIONS.has(lower) || PREPOSITIONS.has(lower)))
      );
  }
};

/** True for a word someone wrote with deliberate capitals inside it, such as GST, iPhone or McDonald. */
export const hasOwnCapitals = (word: string): boolean =>
  [...word].length > 1 && /\p{Lu}/u.test(word.slice(1));

/** Upper-cases the first letter of a word and lower-cases the rest. */
export const capitalise = (word: string): string => {
  const [first = "", ...rest] = [...word.toLocaleLowerCase()];
  return first.toLocaleUpperCase() + rest.join("");
};

/** Splits a line into words and the text between them; words are at odd positions. */
const WORD = /([\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’][\p{L}\p{M}\p{N}]+)*)/u;

/** After any of these, a new title part starts, as in a subtitle. */
const PART_BREAK = /[:—–?!.]\s*$/u;

/** Puts one line into title case in the chosen style. */
const titleLine = (line: string, style: TitleStyle, keep: boolean): string => {
  // A line typed in capitals has no deliberate capitals to keep.
  const source = /\p{Ll}/u.test(line) ? line : line.toLocaleLowerCase();
  const pieces = source.split(WORD);
  const wordPositions = pieces
    .map((_, index) => index)
    .filter((index) => index % 2 === 1);
  const first = wordPositions[0];
  // APA names the first word and the one after a colon, but not the last.
  const last = style === "apa" ? undefined : wordPositions.at(-1);

  return pieces
    .map((piece, index) => {
      if (index % 2 === 0) return piece;
      if (keep && hasOwnCapitals(piece)) return piece;
      const startsPart =
        index === first || PART_BREAK.test(pieces[index - 1] ?? "");
      if (index !== last && !startsPart && isMinorWord(piece, style))
        return piece.toLocaleLowerCase();
      return capitalise(piece);
    })
    .join("");
};

/** Puts every line into title case: each line is treated as its own title. */
export const toTitleCase = (
  text: string,
  style: TitleStyle,
  keepCapitals = true,
): string => mapLines(text, (line) => titleLine(line, style, keepCapitals));

/** Lists the words a style keeps in lower case within this text, for explaining the result. */
export const lowercasedWords = (text: string, style: TitleStyle): string[] => {
  const found = new Set<string>();
  for (const match of text.matchAll(new RegExp(WORD, "gu"))) {
    if (isMinorWord(match[0], style)) found.add(match[0].toLowerCase());
  }
  return [...found];
};
