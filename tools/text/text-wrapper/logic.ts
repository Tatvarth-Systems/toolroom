import { joinLinesLike, splitLines } from "../_kit/lines";
import { countGraphemes, graphemes } from "../_kit/segment";

export type WrapOptions = {
  /** Most characters on a line, prefixes included. */
  width: number;
  /** Join the lines of each paragraph before wrapping, so short lines fill up again. */
  reflow: boolean;
  /** Cut words longer than a whole line, such as long links; off leaves them on their own line. */
  breakLongWords: boolean;
};

export const DEFAULT_WRAP_OPTIONS: WrapOptions = {
  width: 72,
  reflow: true,
  breakLongWords: false,
};

/** Indent and email quote marks at the start of a line, then a bullet or list number. */
const LEAD = /^([ \t]*(?:>[ \t]?)*)((?:[-*+•]|\d{1,3}[.)])[ \t]+)?/;
const FENCE = /^[ \t]*(?:```|~~~)/;

type Line = { quote: string; marker: string; body: string; raw: string };

/** Splits a line into its quote or indent, its list marker and the rest. */
const readLine = (raw: string): Line => {
  const match = LEAD.exec(raw)!;
  const quote = match[1];
  const marker = match[2] ?? "";
  return { quote, marker, body: raw.slice(quote.length + marker.length), raw };
};

/** Fills lines with words up to the width, starting the first with `first` and the rest with `next`. */
const fill = (
  words: readonly string[],
  first: string,
  next: string,
  options: WrapOptions,
): string[] => {
  const out: string[] = [];
  let line = first;
  let empty = true;
  const room = (prefix: string) =>
    Math.max(1, options.width - countGraphemes(prefix));

  /** Ends the current line and starts the next one. */
  const flush = () => {
    out.push(line.trimEnd());
    line = next;
    empty = true;
  };

  for (const word of words) {
    const size = countGraphemes(word);
    if (!empty && countGraphemes(line) + 1 + size > options.width) flush();
    if (empty && options.breakLongWords && size > room(line)) {
      // Cut the word into pieces that each fill a line.
      const chars = graphemes(word);
      while (chars.length > room(line)) {
        line += chars.splice(0, room(line)).join("");
        flush();
      }
      line += chars.join("");
      empty = !chars.length;
      continue;
    }
    line += empty ? word : ` ${word}`;
    empty = false;
  }
  if (!empty || !out.length) out.push(line.trimEnd());
  return out;
};

/** Wraps text at a fixed width, keeping paragraphs, email quotes, list indents and code blocks intact. */
export const wrapText = (
  text: string,
  options: WrapOptions,
): { text: string; longLines: number } => {
  const lines = splitLines(text);
  const out: string[] = [];
  let inFence = false;
  let block: Line[] = [];

  /** Wraps the lines collected so far as one paragraph or list item. */
  const flushBlock = () => {
    if (!block.length) return;
    const [head] = block;
    const words = block
      .flatMap((line) => line.body.split(/\s+/))
      .filter(Boolean);
    const hanging = head.quote + " ".repeat(countGraphemes(head.marker));
    out.push(...fill(words, head.quote + head.marker, hanging, options));
    block = [];
  };

  for (const raw of lines) {
    if (FENCE.test(raw)) {
      flushBlock();
      inFence = !inFence;
      out.push(raw);
      continue;
    }
    const line = readLine(raw);
    if (inFence || !line.body.trim()) {
      flushBlock();
      out.push(inFence ? raw : raw.trimEnd());
      continue;
    }
    const head = block[0];
    const previous = block.at(-1);
    // Only a line long enough to have been wrapped is joined to the next; short lines such as
    // "Regards," or an address line were broken on purpose.
    const continues =
      options.reflow &&
      head &&
      previous &&
      !line.marker &&
      countGraphemes(previous.raw.trimEnd()) >=
        Math.min(40, Math.floor(options.width * 0.6)) &&
      line.quote.replace(/\s/g, "") === head.quote.replace(/\s/g, "");
    if (!continues) flushBlock();
    block.push(line);
  }
  flushBlock();

  return {
    text: joinLinesLike(out, text),
    longLines: out.filter((line) => countGraphemes(line) > options.width)
      .length,
  };
};
