import { toCsv } from "@/lib/csv";

import { STOP_WORDS, wordTokens } from "../_kit/segment";

export type PhraseLength = 1 | 2 | 3;

export type FrequencyOptions = {
  /** Words per phrase: 1 for single words, 2 or 3 for phrases. */
  phraseLength: PhraseLength;
  /** Leave out filler words such as "the" and "and", and phrases that start or end with one. */
  skipStopWords: boolean;
  /** Leave out words made only of digits. */
  skipNumbers: boolean;
  /** Count "Apple" and "apple" separately. */
  matchCase: boolean;
};

export type FrequencyRow = {
  phrase: string;
  count: number;
  /** Share of all words taken up by this phrase, in percent. */
  density: number;
};

export type FrequencyResult = {
  totalWords: number;
  /** Different words or phrases found after filtering. */
  distinct: number;
  rows: FrequencyRow[];
};

/** Between two words, anything but spaces, hyphens and apostrophes ends a phrase (a full stop, comma or line break). */
const PHRASE_BREAK = /[^\s\-'’]/u;
const DIGITS = /^\p{N}[\p{N}.,:]*$/u;

/** Splits text into runs of words that can form phrases, breaking at punctuation and line breaks. */
const wordRuns = (text: string, matchCase: boolean): string[][] => {
  const runs: string[][] = [];
  let run: string[] = [];
  let end = 0;
  for (const { word, index } of wordTokens(text)) {
    const gap = text.slice(end, index);
    if (run.length && (PHRASE_BREAK.test(gap) || /\n/.test(gap))) {
      runs.push(run);
      run = [];
    }
    run.push(matchCase ? word : word.toLocaleLowerCase());
    end = index + word.length;
  }
  if (run.length) runs.push(run);
  return runs;
};

/** True when a word is filler that says little on its own. */
const isStopWord = (word: string): boolean =>
  STOP_WORDS.has(word.toLocaleLowerCase());

/** Counts how often each word or phrase appears, with its keyword density. */
export const wordFrequency = (
  text: string,
  options: FrequencyOptions,
): FrequencyResult => {
  const runs = wordRuns(text, options.matchCase);
  const totalWords = runs.reduce((sum, run) => sum + run.length, 0);
  const counts = new Map<string, number>();
  const n = options.phraseLength;

  for (const run of runs) {
    for (let start = 0; start + n <= run.length; start++) {
      const words = run.slice(start, start + n);
      if (options.skipNumbers && words.some((word) => DIGITS.test(word)))
        continue;
      if (
        options.skipStopWords &&
        (isStopWord(words[0]) || isStopWord(words[n - 1]))
      )
        continue;
      const phrase = words.join(" ");
      counts.set(phrase, (counts.get(phrase) ?? 0) + 1);
    }
  }

  const rows = [...counts]
    .map(([phrase, count]) => ({
      phrase,
      count,
      density: totalWords ? ((count * n) / totalWords) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count || a.phrase.localeCompare(b.phrase));
  return { totalWords, distinct: rows.length, rows };
};

/** Writes the frequency table as CSV for a spreadsheet. */
export const frequencyCsv = (rows: readonly FrequencyRow[]): string =>
  toCsv([
    ["Word or phrase", "Count", "Density %"],
    ...rows.map((row) => [
      row.phrase,
      String(row.count),
      row.density.toFixed(2),
    ]),
  ]);
