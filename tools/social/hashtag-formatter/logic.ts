import { tally, type Tallied } from "@/tools/text/_kit/extract";

import { findHashtags, findMentions } from "../_kit/tags";

export type TagCase = "camel" | "lower" | "keep";

/** Takes accents, signs and spaces out of a phrase and joins its words. */
const joinWords = (phrase: string, letterCase: TagCase): string => {
  const words = phrase
    .replace(/&/g, " and ")
    // An apostrophe is inside a word, so "don't" stays one.
    .replace(/['’]/g, "")
    .split(/[^\p{L}\p{M}\p{N}_]+/u)
    .filter(Boolean);
  if (letterCase === "lower") return words.join("").toLocaleLowerCase();
  if (letterCase === "keep" || words.length === 1) return words.join("");
  return words
    .map((word) => {
      const [first = ""] = word;
      return first.toLocaleUpperCase() + word.slice(first.length);
    })
    .join("");
};

export type MadeTags = {
  tags: string[];
  /** Phrases that came up again. */
  repeats: number;
  /** Tags of digits only, which some platforms don't link. */
  digitsOnly: string[];
};

/** Makes hashtags from a list of words or phrases, or from hashtags in any form. */
export const makeTags = (text: string, letterCase: TagCase): MadeTags => {
  const phrases = text
    // "#one #two" and "#one#two" are lists as well.
    .replace(/[#＃]/g, "\n")
    .split(/[\n,;|]+/)
    .filter((phrase) => /[\p{L}\p{N}]/u.test(phrase));
  const byKey = new Map<string, string>();
  let repeats = 0;
  for (const phrase of phrases) {
    const tag = joinWords(phrase, letterCase);
    const key = tag.toLocaleLowerCase();
    if (byKey.has(key)) repeats += 1;
    else byKey.set(key, `#${tag}`);
  }
  const tags = [...byKey.values()];
  return {
    tags,
    repeats,
    digitsOnly: tags.filter((tag) => /^#[\p{N}_]+$/u.test(tag)),
  };
};

export type Wanted = "hashtags" | "mentions" | "both";

/** Collects the hashtags and mentions of posts, the most used first. */
export const collectTags = (text: string, wanted: Wanted): Tallied[] =>
  tally(
    [
      ...(wanted === "mentions"
        ? []
        : findHashtags(text).map((found) => ({ ...found, sign: "#" }))),
      ...(wanted === "hashtags"
        ? []
        : findMentions(text).map((found) => ({ ...found, sign: "@" }))),
    ]
      .sort((a, b) => a.index - b.index)
      .map(({ sign, tag }) => ({
        value: sign + tag,
        key: (sign + tag).toLocaleLowerCase(),
      })),
    true,
  ).sort((a, b) => b.count - a.count);
