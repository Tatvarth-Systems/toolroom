/** A hashtag or mention with the place where it starts. */
export type Tag = { tag: string; index: number };

const LINK = /https?:\/\/\S+/giu;
const HASHTAG = /(?<![\p{L}\p{M}\p{N}_&/#])[#＃]([\p{L}\p{M}\p{N}_]+)/gu;
const MENTION =
  /(?<![\p{L}\p{N}_@./-])@([a-z0-9_](?:[a-z0-9_.-]*[a-z0-9_])?)/giu;

/** Blanks out links, whose parts after # and @ aren't tags, without moving anything. */
const withoutLinks = (text: string): string =>
  text.replace(LINK, (link) => " ".repeat(link.length));

/** Finds the hashtags in a text, without the # sign. */
export const findHashtags = (text: string): Tag[] =>
  [...withoutLinks(text).matchAll(HASHTAG)].map((match) => ({
    tag: match[1],
    index: match.index,
  }));

/** Finds the mentions in a text, without the @ sign. Email addresses aren't mentions. */
export const findMentions = (text: string): Tag[] =>
  [...withoutLinks(text).matchAll(MENTION)].map((match) => ({
    tag: match[1],
    index: match.index,
  }));
