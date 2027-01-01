import { mapLines } from "../_kit/lines";
import {
  capitalise,
  hasOwnCapitals,
  toTitleCase,
} from "../title-case-converter/logic";

export type WritingCase =
  | "sentence"
  | "lower"
  | "upper"
  | "capitalized"
  | "title"
  | "alternating"
  | "inverse";

export type CodeCase =
  "camel" | "pascal" | "snake" | "kebab" | "constant" | "dot" | "path";

export type CaseId = WritingCase | CodeCase;

export type CaseOptions = {
  /** Leave words such as GST, NASA or iPhone as they are in sentence, capitalised and title case. */
  keepAcronyms: boolean;
};

const WORD = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’][\p{L}\p{M}\p{N}]+)*/gu;

/** True when text has lower-case letters, so its capitals were typed on purpose. */
const hasLowerCase = (text: string): boolean => /\p{Ll}/u.test(text);

/** True when a word on this line keeps its capitals: kept words must have them, on a line not typed all in capitals. */
const keepsWord = (word: string, line: string, keep: boolean): boolean =>
  keep && hasLowerCase(line) && hasOwnCapitals(word);

/** Lower-cases text but keeps words with deliberate capitals, judging each line on its own. */
const lowerKeeping = (text: string, keep: boolean): string =>
  mapLines(text, (line) =>
    line.replace(WORD, (word) =>
      keepsWord(word, line, keep) ? word : word.toLocaleLowerCase(),
    ),
  );

/** Capitalises the first letter of each sentence and the word "I". */
const sentenceCase = (text: string, keep: boolean): string =>
  lowerKeeping(text, keep)
    .replace(/\bi(?=\b|['’](?:m|ve|ll|d)\b)(?!\.\s?e\b)/g, "I")
    .replace(
      // "e.g." and the like don't end a sentence.
      /(^|(?<!\b(?:e\.g|i\.e|vs|cf|viz))[.!?]\s+|\n\s*)(["'“‘(\[]*)(\p{L}[\p{L}\p{M}\p{N}]*)/giu,
      (whole, before: string, opening: string, word: string) =>
        // iPhone and eBay keep their small first letter.
        keep && hasOwnCapitals(word)
          ? whole
          : before +
            opening +
            word.replace(/^./u, (letter) => letter.toLocaleUpperCase()),
    );

/** Capitalises every word. */
const capitalizedCase = (text: string, keep: boolean): string =>
  mapLines(text, (line) =>
    line.replace(WORD, (word) =>
      keepsWord(word, line, keep)
        ? word
        : word
            .split(/(['’])/)
            .map((part, index) =>
              index === 0 ? capitalise(part) : part.toLocaleLowerCase(),
            )
            .join(""),
    ),
  );

/** Alternates lower and upper case letter by letter, skipping anything that isn't a letter. */
const alternatingCase = (text: string): string => {
  let upper = false;
  return [...text]
    .map((char) => {
      if (!/\p{L}/u.test(char)) return char;
      const next = upper ? char.toLocaleUpperCase() : char.toLocaleLowerCase();
      upper = !upper;
      return next;
    })
    .join("");
};

/** Swaps the case of every letter. */
const inverseCase = (text: string): string =>
  [...text]
    .map((char) => {
      const lower = char.toLocaleLowerCase();
      return char === lower ? char.toLocaleUpperCase() : lower;
    })
    .join("");

/** Splits a phrase or identifier into its words, including at camelCase humps: "parseHTTPResponse2" → parse, HTTP, Response2. */
export const identifierWords = (line: string): string[] =>
  line
    .replace(/['’]/g, "")
    .replace(/([\p{Ll}\p{M}\p{N}])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, "$1 $2")
    // Vowel signs, accents and joiners belong to the letter before them.
    .split(/[^\p{L}\p{M}\p{N}\u200c\u200d]+/u)
    .filter(Boolean);

/** Joins words into one programming-style name. */
const codeName = (words: string[], id: CodeCase): string => {
  const lower = words.map((word) => word.toLocaleLowerCase());
  switch (id) {
    case "camel":
      return lower.map((word, i) => (i ? capitalise(word) : word)).join("");
    case "pascal":
      return lower.map(capitalise).join("");
    case "snake":
      return lower.join("_");
    case "kebab":
      return lower.join("-");
    case "constant":
      return lower.join("_").toLocaleUpperCase();
    case "dot":
      return lower.join(".");
    case "path":
      return lower.join("/");
  }
};

const CODE_CASES = new Set<CaseId>([
  "camel",
  "pascal",
  "snake",
  "kebab",
  "constant",
  "dot",
  "path",
]);

/** True for the programming cases, which turn each line into one name. */
export const isCodeCase = (id: CaseId): id is CodeCase => CODE_CASES.has(id);

/** Converts text to the chosen case. Programming cases convert each line into a single name. */
export const convertCase = (
  text: string,
  id: CaseId,
  options: CaseOptions,
): string => {
  if (isCodeCase(id))
    return mapLines(text, (line) => codeName(identifierWords(line), id));
  switch (id) {
    case "sentence":
      return sentenceCase(text, options.keepAcronyms);
    case "lower":
      return text.toLocaleLowerCase();
    case "upper":
      return text.toLocaleUpperCase();
    case "capitalized":
      return capitalizedCase(text, options.keepAcronyms);
    case "title":
      return toTitleCase(text, "chicago", options.keepAcronyms);
    case "alternating":
      return alternatingCase(text);
    case "inverse":
      return inverseCase(text);
  }
};
