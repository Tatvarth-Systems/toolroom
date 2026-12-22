import { randomIndex } from "@/tools/developer/_kit/random";

export type Separator = "-" | " " | "." | "_";

export type PassphraseOptions = {
  words: number;
  separator: Separator;
  capitals: boolean;
  /** Puts one random digit after one random word, for sites that insist on a number. */
  digit: boolean;
};

export const MIN_WORDS = 3;
export const MAX_WORDS = 12;
export const MAX_COUNT = 50;
/** Words in the list, checked by a test so the page can show the strength before the list loads. */
export const WORD_COUNT = 7772;

/** Makes a passphrase from randomly drawn words. */
export const generatePassphrase = (
  list: readonly string[],
  { words, separator, capitals, digit }: PassphraseOptions,
  pick: (max: number) => number = randomIndex,
): string => {
  const chosen = Array.from({ length: words }, () => {
    const word = list[pick(list.length)];
    return capitals ? word[0].toUpperCase() + word.slice(1) : word;
  });
  if (digit) chosen[pick(words)] += pick(10);
  return chosen.join(separator);
};

/** Returns the strength in bits. Capitals and separators add nothing, since they follow a fixed rule. */
export const passphraseBits = ({
  words,
  digit,
}: Pick<PassphraseOptions, "words" | "digit">): number =>
  Math.floor(
    words * Math.log2(WORD_COUNT) + (digit ? Math.log2(10 * words) : 0),
  );
