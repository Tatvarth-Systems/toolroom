import { TEXTS, type Language } from "./texts";

/** Characters that count as one word, the usual measure for typing speed. */
export const WORD = 5;

/** Splits a text into words. */
export const wordsOf = (text: string): string[] =>
  text.normalize("NFC").trim().split(/\s+/).filter(Boolean);

/** Puts texts one after the other, starting with another one each time, until there are enough words. */
export const pickWords = (
  language: Language,
  own: string,
  round: number,
  least: number,
): string[] => {
  if (language === "own") return wordsOf(own);
  const texts = TEXTS[language];
  const words: string[] = [];
  for (let index = round; words.length < least; index += 1)
    words.push(...wordsOf(texts[index % texts.length]));
  return words;
};

/** Cleans what was typed: no space at the start and never two in a row. */
export const cleanTyped = (value: string): string =>
  value.replace(/\s+/g, " ").replace(/^ /, "");

export type Strokes = {
  /** Characters typed, with those that were deleted later. */
  all: number;
  right: number;
  /** Letters of the text that were missed, with how often. */
  missed: Readonly<Record<string, number>>;
};
export const NO_STROKES: Strokes = { all: 0, right: 0, missed: {} };

/** Judges the characters that were added since the last look, each at the moment it was typed. */
export const countStrokes = (
  strokes: Strokes,
  before: string,
  after: string,
  words: readonly string[],
): Strokes => {
  [before, after] = [before.normalize("NFC"), after.normalize("NFC")];
  let same = 0;
  while (same < before.length && before[same] === after[same]) same += 1;
  let { all, right } = strokes;
  const missed = { ...strokes.missed };
  for (let index = same; index < after.length; index += 1) {
    const done = after.slice(0, index).split(" ");
    const place = done[done.length - 1].length;
    // Past the end of a word, a space is due.
    const wanted = words[done.length - 1]?.[place] ?? " ";
    all += 1;
    if (after[index] === wanted) right += 1;
    else missed[wanted] = (missed[wanted] ?? 0) + 1;
  }
  return { all, right, missed };
};

export type Result = {
  /** Words a minute from correct words only. */
  net: number;
  /** Words a minute from everything typed. */
  gross: number;
  /** Share of keystrokes that were right, in percent. */
  accuracy: number;
  /** Keystrokes an hour, as some job notices ask for them. */
  hourly: number;
  wrongWords: number;
  seconds: number;
};

/** Works out the result of a test. The word that was cut off by the clock counts as far as it was right. */
export const scoreTyping = (
  typed: string,
  words: readonly string[],
  strokes: Strokes,
  seconds: number,
): Result => {
  const parts = typed ? typed.normalize("NFC").split(" ") : [];
  const last = parts.length - 1;
  let right = 0;
  let wrongWords = 0;
  parts.forEach((part, index) => {
    const word = words[index] ?? "";
    if (index < last) {
      if (part === word) right += part.length + 1;
      else wrongWords += 1;
    } else if (word.startsWith(part)) right += part.length;
    else wrongWords += 1;
  });
  const minutes = seconds / 60;
  /** Turns characters into words a minute. */
  const speed = (characters: number) =>
    minutes ? characters / WORD / minutes : 0;
  return {
    net: speed(right),
    gross: speed(typed.length),
    accuracy: strokes.all ? (strokes.right / strokes.all) * 100 : 0,
    hourly: minutes ? (strokes.all / minutes) * 60 : 0,
    wrongWords,
    seconds,
  };
};

/** Tells whether all words were typed. */
export const isComplete = (
  typed: string,
  words: readonly string[],
): boolean => {
  const parts = typed.normalize("NFC").split(" ");
  return (
    words.length > 0 &&
    (parts.length > words.length ||
      (parts.length === words.length && parts.at(-1) === words.at(-1)))
  );
};

/** Lists the letters that were missed most. */
export const hardest = ({ missed }: Strokes, most = 5): string[] =>
  Object.entries(missed)
    .filter(([sign]) => sign.trim())
    .sort(([, a], [, b]) => b - a)
    .slice(0, most)
    .map(([sign, count]) => `${sign} (${count})`);
