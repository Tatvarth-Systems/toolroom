import { splitLines } from "../_kit/lines";
import { countGraphemes, graphemes, sentences } from "../_kit/segment";

export type SplitBy = "characters" | "words" | "lines" | "sentences";
export type PartLabel = "none" | "start" | "end" | "part";

export type SplitOptions = {
  by: SplitBy;
  /** Characters, words, lines or sentences in each part. */
  size: number;
  /** When splitting by characters, break between words rather than inside one. */
  keepWords: boolean;
  label: PartLabel;
};

export const DEFAULT_SPLIT_OPTIONS: SplitOptions = {
  by: "characters",
  size: 280,
  keepWords: true,
  label: "end",
};

export type Part = { text: string; characters: number };

/** Writes a part with its label, such as "2/5 text" or "text (2/5)". */
export const labelPart = (
  text: string,
  label: PartLabel,
  index: number,
  total: number,
): string => {
  if (label === "none" || total < 2) return text;
  const count = `${index}/${total}`;
  if (label === "start") return `${count} ${text}`;
  if (label === "end") return `${text} (${count})`;
  return `Part ${index} of ${total}: ${text}`;
};

/** Characters a label adds at most, for a given number of parts. */
const labelLength = (label: PartLabel, total: number): number =>
  countGraphemes(labelPart("", label, total, total));

/** True for spaces, tabs and line breaks. */
const isSpace = (char: string): boolean => /^\s+$/.test(char);

/** Cuts text into pieces of at most `limit` characters, at a space when it can. */
const cutByCharacters = (
  text: string,
  limit: number,
  keepWords: boolean,
): string[] => {
  const chars = graphemes(text);
  const pieces: string[] = [];
  let start = 0;
  while (start < chars.length) {
    while (start < chars.length && isSpace(chars[start])) start++;
    if (start >= chars.length) break;
    let end = Math.min(start + limit, chars.length);
    if (keepWords && end < chars.length && !isSpace(chars[end])) {
      let space = end - 1;
      while (space > start && !isSpace(chars[space])) space--;
      // A word longer than the limit has to be cut.
      if (space > start) end = space;
    }
    pieces.push(chars.slice(start, end).join("").trimEnd());
    start = end;
  }
  return pieces;
};

/** Groups items into pieces of `size`, joined with `glue`. */
const group = (
  items: readonly string[],
  size: number,
  glue: string,
): string[] => {
  const pieces: string[] = [];
  for (let i = 0; i < items.length; i += size)
    pieces.push(items.slice(i, i + size).join(glue));
  return pieces;
};

/** Cuts text into groups of whole words, keeping the spacing and line breaks between them. */
const cutByWords = (text: string, size: number): string[] => {
  const words = [...text.matchAll(/\S+/g)];
  const pieces: string[] = [];
  for (let i = 0; i < words.length; i += size) {
    const first = words[i];
    const last = words[Math.min(i + size, words.length) - 1];
    pieces.push(text.slice(first.index, last.index + last[0].length));
  }
  return pieces;
};

/** Splits text into parts by characters, words, lines or sentences, with optional "1/3" labels. */
export const splitText = (text: string, options: SplitOptions): Part[] => {
  const size = Math.max(1, Math.floor(options.size));
  if (!text.trim()) return [];
  let pieces: string[];

  if (options.by === "characters") {
    // A label's length depends on how many parts there are, which depends on the label: settle it in a few rounds.
    let total = 1;
    pieces = [];
    for (let round = 0; round < 4; round++) {
      const room = Math.max(
        1,
        size -
          (options.label === "none"
            ? 0
            : labelLength(options.label, Math.max(total, 2))),
      );
      pieces = cutByCharacters(text, room, options.keepWords);
      if (
        String(pieces.length).length <= String(total).length &&
        pieces.length <= total
      )
        break;
      total = pieces.length;
    }
  } else if (options.by === "words") pieces = cutByWords(text, size);
  else if (options.by === "lines")
    pieces = group(
      splitLines(text).filter((line) => line.trim()),
      size,
      "\n",
    );
  else
    pieces = group(
      sentences(text)
        .map((sentence) => sentence.text.trim())
        .filter(Boolean),
      size,
      " ",
    );

  return pieces.map((piece, index) => {
    const labelled = labelPart(piece, options.label, index + 1, pieces.length);
    return { text: labelled, characters: countGraphemes(labelled) };
  });
};
