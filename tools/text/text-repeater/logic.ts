import { countGraphemes, graphemes } from "../_kit/segment";

export type RepeatOptions = {
  /** Repeat a number of times, or until the result reaches a length. */
  by: "times" | "length";
  times: number;
  /** Target length in characters, as people count them (an emoji is one). */
  length: number;
  separator: string;
  /** Put a number before each copy: 1. text, 2. text … */
  numbered: boolean;
};

export const DEFAULT_REPEAT_OPTIONS: RepeatOptions = {
  by: "times",
  times: 10,
  length: 160,
  separator: "\n",
  numbered: false,
};

/** Largest result, in characters, so the page stays responsive. */
export const MAX_RESULT = 2_000_000;

export type RepeatResult = {
  text: string;
  copies: number;
  /** Characters in the result, as people count them. */
  characters: number;
  capped: boolean;
};

const EMPTY: RepeatResult = {
  text: "",
  copies: 0,
  characters: 0,
  capped: false,
};

/** Repeats text a number of times, stopping before the result grows past the size limit. */
const repeatTimes = (
  text: string,
  options: RepeatOptions,
  copy: (i: number) => string,
): RepeatResult => {
  const wanted = Math.max(0, Math.floor(options.times));
  const textSize = countGraphemes(text);
  const separatorSize = countGraphemes(options.separator);
  const parts: string[] = [];
  let size = 0;
  let characters = 0;
  for (let i = 0; i < wanted; i++) {
    const part = copy(i);
    size += part.length + (i ? options.separator.length : 0);
    if (size > MAX_RESULT)
      return {
        text: parts.join(options.separator),
        copies: i,
        characters,
        capped: true,
      };
    parts.push(part);
    // The number before a copy is plain ASCII, so its length is its character count.
    characters +=
      textSize + (part.length - text.length) + (i ? separatorSize : 0);
  }
  return {
    text: parts.join(options.separator),
    copies: wanted,
    characters,
    capped: false,
  };
};

/** Repeats text until it is exactly a number of characters long, cutting the last copy at a whole character. */
const repeatToLength = (
  text: string,
  options: RepeatOptions,
  copy: (i: number) => string,
): RepeatResult => {
  const requested = Math.max(0, Math.floor(options.length));
  const target = Math.min(requested, MAX_RESULT);
  const capped = target < requested;
  if (!target) return { ...EMPTY, capped };

  if (!options.numbered) {
    // Every copy after the first is the separator plus the text, so whole copies are added at once.
    const first = graphemes(text);
    if (first.length >= target)
      return {
        text: first.slice(0, target).join(""),
        copies: 1,
        characters: target,
        capped,
      };
    const next = graphemes(`${options.separator}${text}`);
    const whole = Math.floor((target - first.length) / next.length);
    const left = target - first.length - whole * next.length;
    return {
      text:
        text +
        `${options.separator}${text}`.repeat(whole) +
        next.slice(0, left).join(""),
      copies: 1 + whole + (left ? 1 : 0),
      characters: target,
      capped,
    };
  }

  // Numbered copies differ only in their ASCII number, so each one's size is added up, not measured.
  const textSize = countGraphemes(text);
  const separatorSize = countGraphemes(options.separator);
  let out = "";
  let have = 0;
  let copies = 0;
  while (have < target) {
    const piece = `${copies ? options.separator : ""}${copy(copies)}`;
    const size =
      textSize +
      (copy(copies).length - text.length) +
      (copies ? separatorSize : 0);
    out +=
      have + size > target
        ? graphemes(piece)
            .slice(0, target - have)
            .join("")
        : piece;
    have = Math.min(target, have + size);
    copies++;
  }
  return { text: out, copies, characters: have, capped };
};

/** Repeats text a number of times or up to an exact length, with a separator and optional numbers. */
export const repeatText = (
  text: string,
  options: RepeatOptions,
): RepeatResult => {
  if (!text) return EMPTY;
  /** One copy of the text, numbered when asked. */
  const copy = (i: number) => (options.numbered ? `${i + 1}. ${text}` : text);
  return options.by === "times"
    ? repeatTimes(text, options, copy)
    : repeatToLength(text, options, copy);
};
