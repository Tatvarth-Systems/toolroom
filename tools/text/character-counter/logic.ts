import { textLimit } from "@/tools/social/_kit/platforms";

import { splitLines } from "../_kit/lines";
import { extractWords, graphemes, utf8Bytes } from "../_kit/segment";

export type CharacterStats = {
  /** Characters as people see them: an emoji or accented letter is one. */
  characters: number;
  /** Characters other than spaces, tabs and line breaks. */
  noSpaces: number;
  words: number;
  lines: number;
  letters: number;
  digits: number;
  /** Spaces, tabs and line breaks. */
  spaces: number;
  /** Punctuation marks and symbols such as ₹ or ©. */
  punctuation: number;
  emoji: number;
  /** Size when saved as UTF-8, the encoding of web pages and most files. */
  utf8Bytes: number;
  /** Length as JavaScript and HTML `maxlength` count it: emoji take two. */
  utf16Units: number;
};

const LETTER = /^\p{L}/u;
const DIGIT = /^\p{N}/u;
const SPACE = /^\s/u;
/** A character drawn as an emoji; © and ™ are plain signs unless a selector asks for the emoji. */
const EMOJI =
  /\p{Emoji_Presentation}|\p{Regional_Indicator}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})|[0-9#*]\uFE0F?\u20E3/u;
const PUNCTUATION = /^[\p{P}\p{S}]/u;

/** Counts characters by kind, plus words, lines and stored size. */
export const characterStats = (text: string): CharacterStats => {
  const stats: CharacterStats = {
    characters: 0,
    noSpaces: 0,
    words: extractWords(text).length,
    lines: splitLines(text).length,
    letters: 0,
    digits: 0,
    spaces: 0,
    punctuation: 0,
    emoji: 0,
    utf8Bytes: utf8Bytes(text),
    utf16Units: text.length,
  };
  for (const character of graphemes(text)) {
    stats.characters++;
    if (SPACE.test(character)) {
      stats.spaces++;
      continue;
    }
    stats.noSpaces++;
    if (EMOJI.test(character)) stats.emoji++;
    else if (LETTER.test(character)) stats.letters++;
    else if (DIGIT.test(character)) stats.digits++;
    else if (PUNCTUATION.test(character)) stats.punctuation++;
  }
  return stats;
};

/** A character limit someone commonly writes to. */
export type LimitPreset = { id: string; label: string; limit: number };

// Limits of social platforms come from the social kit. The others are as Google
// Ads, Google Play and App Store help publish them, checked December 2026;
// review each January. Google cuts titles and descriptions by pixel width, so those two are guides.
export const LIMIT_PRESETS = [
  { id: "seo-title", label: "Page title for Google (about 60)", limit: 60 },
  {
    id: "meta-description",
    label: "Meta description (about 155)",
    limit: 155,
  },
  { id: "x", label: "X post (280)", limit: textLimit("x").limit },
  {
    id: "bluesky",
    label: "Bluesky post (300)",
    limit: textLimit("bluesky").limit,
  },
  {
    id: "threads",
    label: "Threads post (500)",
    limit: textLimit("threads").limit,
  },
  {
    id: "instagram",
    label: "Instagram caption (2,200)",
    limit: textLimit("instagram").limit,
  },
  {
    id: "linkedin",
    label: "LinkedIn post (3,000)",
    limit: textLimit("linkedin").limit,
  },
  {
    id: "youtube-title",
    label: "YouTube title (100)",
    limit: textLimit("youtube-title").limit,
  },
  {
    id: "youtube-description",
    label: "YouTube description (5,000)",
    limit: textLimit("youtube-description").limit,
  },
  { id: "ads-headline", label: "Google Ads headline (30)", limit: 30 },
  { id: "ads-description", label: "Google Ads description (90)", limit: 90 },
  { id: "app-subtitle", label: "App Store subtitle (30)", limit: 30 },
  {
    id: "play-short",
    label: "Google Play short description (80)",
    limit: 80,
  },
  { id: "sms", label: "One SMS, plain letters (160)", limit: 160 },
] as const satisfies readonly LimitPreset[];

export type LimitCheck = {
  limit: number;
  count: number;
  /** Characters still free; 0 once the limit is reached. */
  remaining: number;
  /** Characters past the limit; 0 while within it. */
  over: number;
  /** How full the limit is, from 0 to 100 (capped). */
  percent: number;
};

/** Compares a character count with a limit. */
export const checkLimit = (count: number, limit: number): LimitCheck => ({
  limit,
  count,
  remaining: Math.max(0, limit - count),
  over: Math.max(0, count - limit),
  percent: limit > 0 ? Math.min(100, (count / limit) * 100) : 0,
});

/** Splits text at a character limit into the part that fits and the part that doesn't. */
export const splitAtLimit = (
  text: string,
  limit: number,
): { fits: string; overflow: string } => {
  const characters = graphemes(text);
  return {
    fits: characters.slice(0, limit).join(""),
    overflow: characters.slice(limit).join(""),
  };
};

export type LineLength = { line: number; text: string; characters: number };

/** Counts the characters on each line, for lists of headlines, titles or subject lines. */
export const lineLengths = (text: string): LineLength[] =>
  splitLines(text).map((line, index) => ({
    line: index + 1,
    text: line,
    characters: graphemes(line).length,
  }));
