export type TextStats = {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  /** Estimated silent reading time in seconds. */
  readingSeconds: number;
  /** Estimated reading-aloud time in seconds. */
  speakingSeconds: number;
};

/** Average adult silent reading speed (words per minute). */
export const READING_WPM = 238;
/** Average presentation speaking speed (words per minute). */
export const SPEAKING_WPM = 140;

const STOP_WORDS = new Set(
  "a about after all also an and any are as at be because been but by can could did do does for from had has have he her his how i if in into is it its just me more most my no not of on one or our out over she so some such than that the their them then there these they this to up us was we were what when which who will with would you your".split(
    " ",
  ),
);

const wordSegmenter = new Intl.Segmenter(undefined, { granularity: "word" });
const sentenceSegmenter = new Intl.Segmenter(undefined, {
  granularity: "sentence",
});
const graphemeSegmenter = new Intl.Segmenter(undefined, {
  granularity: "grapheme",
});

/** Returns every word in the text, using the browser's language-aware word boundaries. */
export const extractWords = (text: string): string[] =>
  [...wordSegmenter.segment(text)]
    .filter((segment) => segment.isWordLike)
    .map((segment) => segment.segment);

/** Counts user-perceived characters, so an emoji or accented letter counts as one. */
export const countCharacters = (text: string): number =>
  [...graphemeSegmenter.segment(text)].length;

/** Counts sentences, ignoring segments that are only whitespace. */
export const countSentences = (text: string): number =>
  [...sentenceSegmenter.segment(text)].filter((s) => s.segment.trim()).length;

/** Counts paragraphs as blocks of text separated by one or more blank lines. */
export const countParagraphs = (text: string): number =>
  text.split(/\n\s*\n/).filter((block) => block.trim()).length;

/** Computes every statistic the word counter shows. */
export const analyzeText = (text: string): TextStats => {
  const words = extractWords(text).length;
  return {
    words,
    characters: countCharacters(text),
    charactersNoSpaces: countCharacters(text.replace(/\s/g, "")),
    sentences: countSentences(text),
    paragraphs: countParagraphs(text),
    lines: text.trim() ? text.trim().split(/\r?\n/).length : 0,
    readingSeconds: Math.round((words / READING_WPM) * 60),
    speakingSeconds: Math.round((words / SPEAKING_WPM) * 60),
  };
};

/** Returns the most frequent meaningful words (stop words and numbers skipped), most common first. */
export const topKeywords = (
  text: string,
  limit = 8,
): { word: string; count: number }[] => {
  const counts = new Map<string, number>();
  for (const raw of extractWords(text)) {
    const word = raw.toLocaleLowerCase();
    if (word.length < 3 || STOP_WORDS.has(word) || /^\d+$/.test(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, limit);
};

/** Formats seconds as a short human duration such as "45 sec", "3 min" or "1 hr 5 min". */
export const formatDuration = (seconds: number): string => {
  if (seconds < 60) return `${seconds} sec`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
};
