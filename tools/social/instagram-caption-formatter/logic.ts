import { findHashtags } from "../_kit/tags";

export type Spacer = "invisible" | "dot" | "bullet" | "none";

export type CaptionOptions = {
  /** What stands in an empty line, so that it can't be dropped. */
  spacer: Spacer;
  /** Collects the hashtags in a block at the end. */
  moveTags: boolean;
};

export const DEFAULT_CAPTION_OPTIONS: CaptionOptions = {
  spacer: "invisible",
  moveTags: false,
};

/** An empty Braille cell: it looks blank, but no app treats it as a space. */
const SPACERS: Record<Spacer, string> = {
  invisible: "\u2800",
  dot: ".",
  bullet: "•",
  none: "",
};

/** Takes hashtags out of a text and gives them back without repeats, in order. Inside a sentence, the word stays. */
export const pullTags = (text: string): { rest: string; tags: string[] } => {
  const found = findHashtags(text);
  const tags = new Map<string, string>();
  let rest = "";
  let from = 0;
  for (const { tag, index } of found) {
    const key = tag.toLocaleLowerCase();
    if (!tags.has(key)) tags.set(key, `#${tag}`);
    rest += text.slice(from, index);
    const after = text.slice(index + tag.length + 1).split("\n", 1)[0];
    // More than tags and signs behind it means that it is part of what is said.
    const before = text.slice(0, index).split("\n").at(-1) ?? "";
    // A tag that ends a sentence, as in "We bake #bread.", belongs to it as well.
    const isLastWord =
      /^\s*[.,!?;:…]/u.test(after) &&
      /[\p{L}\p{M}\p{N}]\s+$/u.test(before) &&
      !/[#＃][\p{L}\p{M}\p{N}_]+\s+$/u.test(before);
    if (
      isLastWord ||
      /[\p{L}\p{N}]/u.test(after.replace(/[#＃][\p{L}\p{M}\p{N}_]+/gu, ""))
    )
      rest += tag;
    from = index + tag.length + 1;
  }
  rest += text.slice(from);
  return {
    rest: rest.replace(/[ \t]{2,}/g, " ").replace(/ +([.,!?;:])/g, "$1"),
    tags: [...tags.values()],
  };
};

/** Brings a caption into a form that keeps its empty lines on Instagram. */
export const formatCaption = (
  text: string,
  { spacer, moveTags }: CaptionOptions,
): string => {
  const { rest, tags } = moveTags ? pullTags(text) : { rest: text, tags: [] };
  const body = rest
    .replace(/\r\n?/g, "\n")
    .split("\n")
    // Spaces at the end of a line are what makes line breaks disappear.
    .map((line) => line.replace(/[\s\u2800]+$/u, ""))
    .join("\n")
    .replace(/^\n+|\n+$/g, "");
  const whole = [body, tags.join(" ")].filter(Boolean).join("\n\n");
  if (!whole) return "";
  return whole
    .split("\n")
    .map((line) => line || SPACERS[spacer])
    .join("\n");
};
