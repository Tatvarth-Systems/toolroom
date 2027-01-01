/** What a joiner must stand between to mean something: a letter other than Latin, a vowel sign or an emoji. */
const JOINED = String.raw`(?:(?!\p{Script=Latin})\p{L}|\p{M}|\p{Extended_Pictographic}|\p{Emoji_Modifier})`;
const SOURCE = String.raw`[\u200B\u2060\uFEFF\u00AD\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]|(?<!${JOINED})[\u200C\u200D]|[\u200C\u200D](?!${JOINED})`;
const INVISIBLE = new RegExp(SOURCE, "u");
const EVERY_INVISIBLE = new RegExp(SOURCE, "gu");

/** Tells whether text has zero-width or control characters; joiners that shape Indian scripts, Persian or emoji don't count. */
export const hasInvisible = (text: string): boolean => INVISIBLE.test(text);

/** Removes zero-width and control characters, keeping joiners that shape Indian scripts, Persian and emoji. */
export const removeInvisible = (text: string): string =>
  text.replace(EVERY_INVISIBLE, "");
