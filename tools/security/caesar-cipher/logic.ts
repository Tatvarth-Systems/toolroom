import { STOP_WORDS } from "@/tools/text/_kit/segment";

const A = 65;

/** Moves one letter along the alphabet, keeping its case; other characters stay as they are. */
const moveLetter = (letter: string, by: number): string => {
  const upper = letter.toUpperCase();
  const moved = String.fromCharCode(
    A + ((((upper.charCodeAt(0) - A + by) % 26) + 26) % 26),
  );
  return letter === upper ? moved : moved.toLowerCase();
};

/** Shifts every English letter by the same amount; a negative shift goes back. */
export const caesar = (text: string, shift: number): string =>
  text.replace(/[a-z]/gi, (letter) => moveLetter(letter, shift));

/** Swaps A with Z, B with Y and so on. Doing it twice gives the text back. */
export const atbash = (text: string): string =>
  text.replace(/[a-z]/gi, (letter) =>
    moveLetter(letter, 25 - 2 * (letter.toUpperCase().charCodeAt(0) - A)),
  );

/** Keeps the letters of a Vigenère key, in capitals. */
export const cleanKey = (key: string): string =>
  key.toUpperCase().replace(/[^A-Z]/g, "");

/** Shifts each letter by the matching letter of a repeated key. Only letters use up the key. */
export const vigenere = (
  text: string,
  key: string,
  direction: 1 | -1,
): string => {
  const letters = cleanKey(key);
  if (!letters) return text;
  let used = 0;
  return text.replace(/[a-z]/gi, (letter) =>
    moveLetter(
      letter,
      direction * (letters.charCodeAt(used++ % letters.length) - A),
    ),
  );
};

/** Share of each letter in ordinary English, in percent, from A to Z. */
const ENGLISH = [
  8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2, 6.1, 7, 0.15, 0.77, 4, 2.4, 6.7, 7.5, 1.9,
  0.095, 6, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2, 0.074,
];
const LETTER_SCORES = ENGLISH.map((share) => Math.log(share / 100));

/** Lists the letters of a text as numbers from 0 to 25. */
const lettersOf = (text: string): number[] =>
  Array.from(cleanKey(text), (letter) => letter.charCodeAt(0) - A);

/** Letter pairs that are common inside English words. */
const PAIRS = new Set(
  "th he in er an re nd on en at ou ed ha to or it is hi es ng st nt ti ar se te al le ve me de ri ro ic ne ea ra ce li ch ll ma om el la co us ur ta as do wo lo go sh po ee oo ss ho wh wi wa be no un il et ac".split(
    " ",
  ),
);

/** Counts the common letter pairs in a word. */
const pairsIn = (word: string): number =>
  Array.from(word).filter((_, index) => PAIRS.has(word.slice(index, index + 2)))
    .length;

/** Rates how much a text looks like English: usual letters and letter pairs, and common words on top. */
const likeEnglish = (text: string): number => {
  const letters = lettersOf(text);
  if (!letters.length) return 0;
  const usual = letters.reduce((sum, letter) => sum + LETTER_SCORES[letter], 0);
  const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
  const pairs = words.reduce((sum, word) => sum + pairsIn(word), 0);
  const common = words
    .filter((word) => STOP_WORDS.has(word))
    .reduce((sum, word) => sum + word.length, 0);
  return (usual + 1.5 * pairs + 4 * common) / letters.length;
};

export type Attempt = { shift: number; text: string };

/** Undoes all 25 shifts, the one that looks most like English first. */
export const tryAllShifts = (text: string): Attempt[] =>
  Array.from({ length: 25 }, (_, index) => {
    const plain = caesar(text, -(index + 1));
    return { shift: index + 1, text: plain, score: likeEnglish(plain) };
  })
    .sort((a, b) => b.score - a.score)
    .map(({ shift, text: plain }) => ({ shift, text: plain }));

/** Letters needed before guessing a Vigenère key makes sense. */
export const LETTERS_TO_GUESS = 100;
const LONGEST_KEY = 12;
/** Letters looked at; more doesn't improve the guess. */
const MOST_LETTERS = 5000;

/** Guesses the key of a Vigenère text in English, or gives undefined when the text is too short. */
export const guessKey = (text: string): string | undefined => {
  const letters = lettersOf(text).slice(0, MOST_LETTERS);
  if (letters.length < LETTERS_TO_GUESS) return undefined;
  const guesses = Array.from({ length: LONGEST_KEY }, (_, index) => {
    const length = index + 1;
    let score = 0;
    const key = Array.from({ length }, (_unused, start) => {
      const column = letters.filter((_letter, i) => i % length === start);
      const scores = Array.from({ length: 26 }, (_shift, shift) =>
        column.reduce(
          (sum, letter) => sum + LETTER_SCORES[(letter - shift + 26) % 26],
          0,
        ),
      );
      const best = Math.max(...scores);
      score += best;
      return String.fromCharCode(A + scores.indexOf(best));
    }).join("");
    // Longer keys fit any text a little better, so each letter has to earn its place.
    return { key, score: score - length * Math.log(letters.length) };
  });
  return guesses.reduce((a, b) => (b.score > a.score ? b : a)).key;
};
