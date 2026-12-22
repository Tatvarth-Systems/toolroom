import { joinLinesLike, mapLines, splitLines } from "../_kit/lines";
import { graphemes } from "../_kit/segment";

export type ReverseMode = "characters" | "words" | "lines" | "letters";

export type ReverseOptions = {
  mode: ReverseMode;
  /** When reversing characters, reverse each line on its own and keep the lines in order. */
  perLine: boolean;
};

export const DEFAULT_REVERSE_OPTIONS: ReverseOptions = {
  mode: "characters",
  perLine: true,
};

/** Reverses characters as people see them, so emoji, flags and Indian-script letters stay whole. */
const reverseCharacters = (text: string): string =>
  graphemes(text).reverse().join("");

/** Reverses text by characters, word order, line order, or the letters inside each word. */
export const reverseText = (text: string, options: ReverseOptions): string => {
  switch (options.mode) {
    case "characters":
      return options.perLine
        ? mapLines(text, reverseCharacters)
        : reverseCharacters(text);
    case "words":
      return mapLines(text, (line) => line.split(/(\s+)/).reverse().join(""));
    case "lines":
      return joinLinesLike(splitLines(text).reverse(), text);
    case "letters":
      return mapLines(text, (line) =>
        line.replace(/[\p{L}\p{M}\p{N}]+/gu, reverseCharacters),
      );
  }
};

/** True when the letters and digits read the same both ways, ignoring case, spaces and punctuation; undefined for under three. */
export const isPalindrome = (text: string): boolean | undefined => {
  const letters = graphemes(
    text
      .normalize("NFC")
      .toLocaleLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}]/gu, ""),
  );
  if (letters.length < 3) return undefined;
  return letters.join("") === [...letters].reverse().join("");
};
