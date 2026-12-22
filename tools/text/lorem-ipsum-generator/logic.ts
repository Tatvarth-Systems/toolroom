import { HINDI_WORDS, LATIN_OPENING, LATIN_WORDS } from "./words";

export type LoremUnit = "paragraphs" | "sentences" | "words" | "items";
export type LoremLanguage = "latin" | "hindi";
export type LoremFormat = "plain" | "html" | "markdown";
export type ParagraphLength = "short" | "medium" | "long";

export type LoremOptions = {
  count: number;
  unit: LoremUnit;
  language: LoremLanguage;
  format: LoremFormat;
  length: ParagraphLength;
  /** Begin with "Lorem ipsum dolor sit amet…" (Latin only). */
  classicStart: boolean;
};

export const DEFAULT_LOREM_OPTIONS: LoremOptions = {
  count: 3,
  unit: "paragraphs",
  language: "latin",
  format: "plain",
  length: "medium",
  classicStart: true,
};

/** Most of any unit, so the page stays responsive. */
export const MAX_COUNT = {
  paragraphs: 200,
  sentences: 1000,
  words: 20_000,
  items: 500,
} as const;

/** Sentences in a paragraph for each length: [fewest, most]. */
const SENTENCES: Record<ParagraphLength, readonly [number, number]> = {
  short: [2, 4],
  medium: [4, 7],
  long: [7, 11],
};

/** Picks a whole number from 0 up to, but not including, max. */
export type Pick = (max: number) => number;

/** Picks a whole number in a range, both ends included. */
const between = (pick: Pick, low: number, high: number): number =>
  low + pick(high - low + 1);

/** Makes a run of random words from the chosen language. */
const words = (
  pick: Pick,
  language: LoremLanguage,
  count: number,
): string[] => {
  const list = language === "latin" ? LATIN_WORDS : HINDI_WORDS;
  return Array.from({ length: count }, () => list[pick(list.length)]);
};

/** Makes one sentence: a capital, a comma now and then, and a full stop (or ।). */
const sentence = (pick: Pick, language: LoremLanguage): string => {
  const parts = words(pick, language, between(pick, 6, 15));
  if (parts.length > 9 && pick(2))
    parts[between(pick, 3, parts.length - 4)] += ",";
  const text = parts.join(" ");
  return language === "latin"
    ? `${text[0].toUpperCase()}${text.slice(1)}.`
    : `${text}।`;
};

/** Makes a paragraph of sentences; the very first may be the classic opening. */
const paragraph = (
  pick: Pick,
  options: LoremOptions,
  first: boolean,
): string => {
  const [low, high] = SENTENCES[options.length];
  const sentences = Array.from({ length: between(pick, low, high) }, () =>
    sentence(pick, options.language),
  );
  if (first && options.classicStart && options.language === "latin")
    sentences[0] = LATIN_OPENING;
  return sentences.join(" ");
};

/** Escapes text for HTML; placeholder words need none, but punctuation is kept safe anyway. */
const html = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Generates placeholder text as paragraphs, sentences, words or list items, in plain text, HTML or Markdown. */
export const generateLorem = (options: LoremOptions, pick: Pick): string => {
  const count = Math.min(
    Math.max(1, Math.floor(options.count)),
    MAX_COUNT[options.unit],
  );
  const classic = options.classicStart && options.language === "latin";

  if (options.unit === "words") {
    const opening = LATIN_OPENING.replace(/[,.]/g, "").toLowerCase().split(" ");
    const list = words(pick, options.language, count).map((word, i) =>
      classic && i < opening.length ? opening[i] : word,
    );
    const text = list.join(" ");
    const capitalised =
      options.language === "latin"
        ? text[0].toUpperCase() + text.slice(1)
        : text;
    return options.format === "html"
      ? `<p>${html(capitalised)}</p>`
      : capitalised;
  }

  if (options.unit === "items") {
    const items = Array.from({ length: count }, (_, i) => {
      if (i === 0 && classic) return "Lorem ipsum dolor sit amet";
      const text = words(pick, options.language, between(pick, 2, 6)).join(" ");
      return options.language === "latin"
        ? text[0].toUpperCase() + text.slice(1)
        : text;
    });
    if (options.format === "html")
      return `<ul>\n${items.map((item) => `  <li>${html(item)}</li>`).join("\n")}\n</ul>`;
    return items
      .map((item) => (options.format === "markdown" ? `- ${item}` : item))
      .join("\n");
  }

  const blocks =
    options.unit === "sentences"
      ? [
          Array.from({ length: count }, (_, i) =>
            i === 0 && classic
              ? LATIN_OPENING
              : sentence(pick, options.language),
          ).join(" "),
        ]
      : Array.from({ length: count }, (_, i) =>
          paragraph(pick, options, i === 0),
        );
  return options.format === "html"
    ? blocks.map((block) => `<p>${html(block)}</p>`).join("\n")
    : blocks.join("\n\n");
};
