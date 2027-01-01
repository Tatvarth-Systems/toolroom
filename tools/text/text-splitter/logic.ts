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
  /** Prefers the end of a paragraph or sentence over any space, when one is near. */
  atSentences?: boolean;
  /** Starts a new part at each line that holds only dashes. */
  atDashes?: boolean;
  /** Splits text into pieces that can't be cut, for places that don't count each character as one. */
  measure?: (text: string) => Piece[];
};

/** Something that can't be cut, such as a letter or a link, and what it counts for. */
export type Piece = { text: string; cost: number };

/** Counts each character as people see it as one. */
const measurePlain = (text: string): Piece[] =>
  graphemes(text).map((character) => ({ text: character, cost: 1 }));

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

/** Finds the best place to end a part: after a paragraph, else after a sentence. Gives `start` when neither is near the end. */
const sentenceEnd = (
  pieces: readonly Piece[],
  start: number,
  end: number,
): number => {
  // A part should be at least half full, or a long text would fall into scraps.
  const least = start + Math.floor((end - start) / 2);
  let sentence = start;
  for (let at = end; at > least; at--) {
    if (!isSpace(pieces[at].text)) continue;
    if (pieces[at].text.includes("\n") && pieces[at + 1]?.text === "\n")
      return at;
    if (sentence > start) continue;
    let last = at - 1;
    while (last > least && /^["'”’)\]]$/.test(pieces[last].text)) last--;
    if (pieces[at].text === "\n" || /^[.!?।…。！？]$/.test(pieces[last].text))
      sentence = at;
  }
  return sentence;
};

/** Cuts text into parts that cost at most `limit`, at a space or the end of a sentence when it can. */
const cutByCharacters = (
  text: string,
  limit: number,
  { keepWords, atSentences, measure = measurePlain }: SplitOptions,
): string[] => {
  const pieces = measure(text);
  const parts: string[] = [];
  let start = 0;
  while (start < pieces.length) {
    while (start < pieces.length && isSpace(pieces[start].text)) start++;
    if (start >= pieces.length) break;
    let end = start;
    let cost = 0;
    while (end < pieces.length && cost + pieces[end].cost <= limit)
      cost += pieces[end++].cost;
    // Something larger than a whole part has to go somewhere.
    if (end === start) end++;
    const cut = end < pieces.length;
    const sentence =
      cut && atSentences ? sentenceEnd(pieces, start, end) : start;
    if (sentence > start) end = sentence;
    else if (keepWords && cut && !isSpace(pieces[end].text)) {
      let space = end - 1;
      while (space > start && !isSpace(pieces[space].text)) space--;
      // A word longer than the limit has to be cut.
      if (space > start) end = space;
    }
    parts.push(
      pieces
        .slice(start, end)
        .map((piece) => piece.text)
        .join("")
        .trimEnd(),
    );
    start = end;
  }
  return parts;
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
    const sections = options.atDashes
      ? text.split(/^[ \t]*-{3,}[ \t]*$/m)
      : [text];
    const { measure = measurePlain } = options;
    const whole = text.trim();
    // Text that fits needs no label, so no room is kept for one.
    const fits =
      sections.length === 1 &&
      measure(whole).reduce((sum, { cost }) => sum + cost, 0) <= size;
    if (fits) pieces = [whole];
    for (let round = 0; round < 4 && !fits; round++) {
      const room = Math.max(
        1,
        size -
          (options.label === "none"
            ? 0
            : labelLength(options.label, Math.max(total, 2))),
      );
      pieces = sections.flatMap((section) =>
        cutByCharacters(section, room, options),
      );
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

  const { measure = measurePlain } = options;
  return pieces.map((piece, index) => {
    const labelled = labelPart(piece, options.label, index + 1, pieces.length);
    return {
      text: labelled,
      characters: measure(labelled).reduce((sum, { cost }) => sum + cost, 0),
    };
  });
};
