import { sentences, wordTokens } from "../_kit/segment";
import { countSyllables } from "./syllables";

export type TextCounts = {
  words: number;
  sentences: number;
  syllables: number;
  /** Letters in the words, used by Coleman-Liau and ARI. */
  letters: number;
  /** Words of three or more syllables. */
  polysyllables: number;
  /** Polysyllables, not counting ones that only reach three syllables through -es, -ed or -ing (Gunning Fog's rule). */
  complex: number;
};

const HAS_LETTER = /\p{L}/u;

/** True when a long word only reaches three syllables through an -es, -ed or -ing ending. */
const longBySuffix = (word: string): boolean => {
  const stem = word.toLowerCase().replace(/(?:es|ed|ing)$/, "");
  return stem !== word.toLowerCase() && countSyllables(stem) < 3;
};

/** Counts the words, sentences, syllables and letters the readability formulas need. */
export const countText = (text: string): TextCounts => {
  const words = wordTokens(text)
    .map((token) => token.word)
    .filter((word) => HAS_LETTER.test(word));
  const counts: TextCounts = {
    words: words.length,
    sentences: words.length ? Math.max(1, sentences(text).length) : 0,
    syllables: 0,
    letters: 0,
    polysyllables: 0,
    complex: 0,
  };
  for (const word of words) {
    const syllables = countSyllables(word);
    counts.syllables += Math.max(1, syllables);
    counts.letters += word.replace(/[^\p{L}\p{N}]/gu, "").length;
    if (syllables >= 3) {
      counts.polysyllables++;
      if (!longBySuffix(word)) counts.complex++;
    }
  }
  return counts;
};

export type ReadabilityScores = {
  /** Flesch Reading Ease: higher is easier, roughly 0 to 100. */
  readingEase: number;
  fleschKincaid: number;
  gunningFog: number;
  smog: number;
  colemanLiau: number;
  automated: number;
  /** Average of the five grade-level scores. */
  averageGrade: number;
};

/** Rounds to one decimal place. */
const round1 = (value: number): number => Math.round(value * 10) / 10;

/** Works out the standard readability scores from text counts; null when there are no words. */
export const readabilityScores = (
  counts: TextCounts,
): ReadabilityScores | null => {
  const { words, sentences: total, syllables, letters } = counts;
  if (!words) return null;
  const wordsPerSentence = words / total;
  const syllablesPerWord = syllables / words;

  const fleschKincaid =
    0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59;
  const gunningFog = 0.4 * (wordsPerSentence + 100 * (counts.complex / words));
  const smog = 1.043 * Math.sqrt(counts.polysyllables * (30 / total)) + 3.1291;
  const colemanLiau =
    0.0588 * ((letters / words) * 100) - 0.296 * ((total / words) * 100) - 15.8;
  const automated = 4.71 * (letters / words) + 0.5 * wordsPerSentence - 21.43;
  const grades = [fleschKincaid, gunningFog, smog, colemanLiau, automated];

  return {
    readingEase: round1(
      206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord,
    ),
    fleschKincaid: round1(fleschKincaid),
    gunningFog: round1(gunningFog),
    smog: round1(smog),
    colemanLiau: round1(colemanLiau),
    automated: round1(automated),
    averageGrade: round1(grades.reduce((sum, g) => sum + g, 0) / grades.length),
  };
};

export type EaseBand = { min: number; label: string; reader: string };

/** Flesch's own bands for the Reading Ease score, highest first. */
export const EASE_BANDS: readonly EaseBand[] = [
  { min: 90, label: "Very easy", reader: "An 11-year-old" },
  { min: 80, label: "Easy", reader: "A 12-year-old" },
  { min: 70, label: "Fairly easy", reader: "A 13-year-old" },
  { min: 60, label: "Plain English", reader: "A 13- to 15-year-old" },
  { min: 50, label: "Fairly difficult", reader: "A 15- to 18-year-old" },
  { min: 30, label: "Difficult", reader: "A college student" },
  { min: -Infinity, label: "Very difficult", reader: "A university graduate" },
];

/** Returns the Flesch band a Reading Ease score falls in. */
export const easeBand = (score: number): EaseBand =>
  // The last band starts at -Infinity, so a band is always found.
  EASE_BANDS.find((band) => score >= band.min) as EaseBand;
