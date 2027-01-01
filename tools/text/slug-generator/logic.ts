import { splitLines } from "../_kit/lines";
import { removeAccents } from "../text-cleaner/logic";
import { romanizeDevanagari } from "./devanagari";

export type SlugSeparator = "-" | "_" | ".";

export type SlugOptions = {
  separator: SlugSeparator;
  lowercase: boolean;
  /** Write accented letters and Hindi in plain English letters, or keep every letter as it is. */
  letters: "english" | "original";
  /** Leave out short words such as a, the, and, of (English only). */
  stopWords: boolean;
  /** Longest slug, cut between words; 0 means no limit. */
  maxLength: number;
  /** Add -2, -3 … to repeated slugs, as a CMS would. */
  unique: boolean;
};

export const DEFAULT_SLUG_OPTIONS: SlugOptions = {
  separator: "-",
  lowercase: true,
  letters: "english",
  stopWords: false,
  maxLength: 0,
  unique: true,
};

/** Short English words that many sites leave out of slugs. */
const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "of",
  "to",
  "in",
  "on",
  "at",
  "for",
  "with",
  "by",
  "from",
  "is",
  "are",
]);

/** Joins words with the separator, stopping before the slug grows past the limit. */
const fit = (
  words: readonly string[],
  separator: string,
  maxLength: number,
): string => {
  if (!maxLength) return words.join(separator);
  let slug = "";
  for (const word of words) {
    const next = slug ? `${slug}${separator}${word}` : word;
    if (next.length > maxLength) return slug || word.slice(0, maxLength);
    slug = next;
  }
  return slug;
};

/** Turns a title into a URL slug: "Café & Bar: Top 10 Tips!" becomes "cafe-and-bar-top-10-tips". */
export const slugify = (title: string, options: SlugOptions): string => {
  let text = title
    .normalize("NFC")
    .replace(/&/g, " and ")
    // Apostrophes join a word rather than split it: don't → dont.
    .replace(/['’‘`]/g, "");
  if (options.letters === "english")
    text = removeAccents(romanizeDevanagari(text)).text;
  if (options.lowercase) text = text.toLocaleLowerCase();

  let words = text.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  if (options.stopWords) {
    const kept = words.filter((word) => !STOP_WORDS.has(word.toLowerCase()));
    if (kept.length) words = kept;
  }
  return fit(words, options.separator, options.maxLength);
};

/** Makes a slug for every line, keeping blank lines and numbering repeats when asked. */
export const makeSlugs = (
  text: string,
  options: SlugOptions,
): { slugs: string[]; repeats: number } => {
  const counts = new Map<string, number>();
  const used = new Set<string>();
  let repeats = 0;
  const slugs = splitLines(text).map((line) => {
    const slug = slugify(line, options);
    if (!slug || !options.unique) return slug;
    if (!used.has(slug)) {
      used.add(slug);
      return slug;
    }
    repeats++;
    let count = counts.get(slug) ?? 1;
    let next: string;
    do {
      const ending = `${options.separator}${++count}`;
      // The number has to fit in the limit too.
      const base = options.maxLength
        ? slug.slice(0, Math.max(1, options.maxLength - ending.length))
        : slug;
      next = `${base.endsWith(options.separator) ? base.slice(0, -1) : base}${ending}`;
    } while (used.has(next));
    counts.set(slug, count);
    used.add(next);
    return next;
  });
  return { slugs, repeats };
};
