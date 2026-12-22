/** Shared, language-aware ways of splitting text, built on the browser's Intl.Segmenter. */

const wordSegmenter = new Intl.Segmenter(undefined, { granularity: "word" });
const sentenceSegmenter = new Intl.Segmenter(undefined, {
  granularity: "sentence",
});
const graphemeSegmenter = new Intl.Segmenter(undefined, {
  granularity: "grapheme",
});

/** Common English words that say little about a text's topic, used to skip filler in keyword lists. */
export const STOP_WORDS: ReadonlySet<string> = new Set(
  "a about above after again all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers him his how i if in into is it its itself just me more most my no nor not of off on once one only or other our ours out over own same she should so some such than that the their theirs them then there these they this those through to too under until up us very was we were what when where which while who whom why will with would you your yours".split(
    " ",
  ),
);

/** A word found in a text, with where it starts. */
export type WordToken = { word: string; index: number };

/** Returns every word in the text with its position, using the browser's language-aware word boundaries. */
export const wordTokens = (text: string): WordToken[] =>
  [...wordSegmenter.segment(text)]
    .filter((segment) => segment.isWordLike)
    .map(({ segment, index }) => ({ word: segment, index }));

/** Returns every word in the text, using the browser's language-aware word boundaries. */
export const extractWords = (text: string): string[] =>
  wordTokens(text).map((token) => token.word);

/** Splits text into user-perceived characters, so an emoji or accented letter is one item. */
export const graphemes = (text: string): string[] =>
  [...graphemeSegmenter.segment(text)].map((segment) => segment.segment);

/** Counts user-perceived characters, so an emoji or accented letter counts as one. */
export const countGraphemes = (text: string): number =>
  [...graphemeSegmenter.segment(text)].length;

/** A sentence found in a text, with where it starts; its text keeps any trailing spaces. */
export type SentenceSpan = { text: string; index: number };

/** Splits text into sentences, leaving out stretches that are only whitespace. */
export const sentences = (text: string): SentenceSpan[] =>
  [...sentenceSegmenter.segment(text)]
    .filter((segment) => segment.segment.trim())
    .map(({ segment, index }) => ({ text: segment, index }));

/** Returns the number of bytes the text takes up when saved as UTF-8. */
export const utf8Bytes = (text: string): number =>
  new TextEncoder().encode(text).length;
