import {
  amountInHindiWords,
  amountInWords,
  MAX_AMOUNT_IN_WORDS,
} from "@/lib/amount-in-words";
import { formatMoney, readNumber } from "@/lib/money";

export type Language = "english" | "hindi";
export type LetterCase = "title" | "upper";

export type WordsRow = {
  /** The amount as typed. */
  source: string;
  /** The amount written in figures. */
  figures?: string;
  words?: string;
  error?: string;
};

/** Most amounts converted in one go. */
export const MAX_ROWS = 2000;

/** Writes one typed amount in words, or says why it can't. */
export const convertAmount = (
  source: string,
  currency: string,
  language: Language,
  letterCase: LetterCase,
): WordsRow => {
  const { value, error } = readNumber(source, { max: MAX_AMOUNT_IN_WORDS });
  if (value === undefined) return { source, error: error ?? "Enter a number" };
  const words =
    language === "hindi"
      ? amountInHindiWords(value)
      : amountInWords(value, currency);
  return {
    source,
    figures: formatMoney(value, currency, { fixed: true }),
    // Hindi has no capital letters, so this only changes English.
    words: letterCase === "upper" ? words?.toUpperCase() : words,
  };
};

/** Converts a list with one amount on each line, skipping blank lines. */
export const convertList = (
  text: string,
  currency: string,
  language: Language,
  letterCase: LetterCase,
): { rows: WordsRow[]; skipped: number } => {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return {
    rows: lines
      .slice(0, MAX_ROWS)
      .map((line) => convertAmount(line, currency, language, letterCase)),
    skipped: Math.max(0, lines.length - MAX_ROWS),
  };
};
