import { graphemes, utf8Bytes } from "@/tools/text/_kit/segment";
import { trimLink } from "@/tools/text/url-extractor/logic";

import { DOMAIN_ENDINGS } from "./domain-endings";
import type { Fold } from "./platforms";

/**
 * How a platform counts:
 * - "x": emoji and most non-Latin letters count as 2 and links as 23.
 * - "threads": an emoji counts as its bytes.
 * - "mastodon": links count as 23, and mentions without their server.
 * - "graphemes": characters as people see them.
 * - "utf16": units of JavaScript. Used where a platform doesn't say how it
 *   counts. It takes most emoji for two or more, so it is on the careful side.
 */
export type CountRule = "x" | "threads" | "mastodon" | "graphemes" | "utf16";

/** A piece of text that can't be cut, with what it costs. */
export type Unit = { text: string; cost: number };

/** What X and Mastodon count for a link of any length. */
export const LINK_COST = 23;

const WEB_LINK = /https?:\/\/[^\s<>"]+/giu;
/** Signs that X takes for a part of the path. Letters such as 次 end the link. */
const PATH = String.raw`[\w\p{Script=Latin}\p{Script=Cyrillic}!*'();:=+,.$/%#[\]~@|&?\-]*`;
/** A domain in Latin letters, or whatever else stands behind https://. */
const HOST = String.raw`(?:(?:[a-z0-9-]+\.)+[a-z0-9-]+(?![\p{Script=Latin}\p{Script=Cyrillic}])|[^\s<>"/?#、。，！？「」]+)`;
// X also turns addresses without https:// into links, if their ending exists.
const ANY_LINK = new RegExp(
  `https?://${HOST}(?::\\d+)?(?:[/?#]${PATH})?|(?<![@#$\\p{L}\\p{N}_.-])(?:[a-z0-9-]+\\.)+([a-z]{2,})(?![\\w-])(?::\\d+)?(?:/${PATH})?`,
  "giu",
);
const MASTODON_MENTION = /(?<![\p{L}\p{N}_/])@\w+@[\w.-]+\w/gu;

const EMOJI =
  /\p{Emoji_Presentation}|\p{Regional_Indicator}|\p{Extended_Pictographic}\uFE0F|[0-9#*]\uFE0F?\u20E3/u;

/** Tells whether a character is shown as an emoji. */
export const isEmoji = (character: string): boolean => EMOJI.test(character);

/** Weighs one letter as X does: 1 for Latin and many other alphabets, 2 for the rest. */
const weighForX = (letter: string): number => {
  const code = letter.codePointAt(0) ?? 0;
  // The ranges in version 3 of X's own twitter-text settings.
  return code <= 4351 ||
    (code >= 8192 && code <= 8205) ||
    (code >= 8208 && code <= 8223) ||
    (code >= 8242 && code <= 8247)
    ? 1
    : 2;
};

/** Counts one character as people see it by a platform's rule. */
const costOf = (character: string, rule: CountRule): number => {
  if (rule === "utf16") return character.length;
  if (rule === "graphemes" || rule === "mastodon") return 1;
  if (isEmoji(character)) return rule === "x" ? 2 : utf8Bytes(character);
  let cost = 0;
  for (const letter of character.normalize("NFC"))
    cost += rule === "x" ? weighForX(letter) : 1;
  return cost;
};

/** Finds the stretches that a platform counts as one thing, in order. */
const wholes = (
  text: string,
  rule: CountRule,
): { start: number; text: string; cost: number }[] => {
  if (rule !== "x" && rule !== "mastodon") return [];
  const links = [...text.matchAll(rule === "x" ? ANY_LINK : WEB_LINK)]
    .filter(([, ending]) => !ending || DOMAIN_ENDINGS.has(ending.toLowerCase()))
    .map((match) => ({
      start: match.index,
      // `trimLink` also decodes &amp;, which would change the length.
      text: match[0].includes("&amp;") ? match[0] : trimLink(match[0]),
      cost: LINK_COST,
    }));
  if (rule === "x") return links;
  const mentions = [...text.matchAll(MASTODON_MENTION)]
    .filter(
      ({ index }) =>
        !links.some(
          (link) =>
            index >= link.start && index < link.start + link.text.length,
        ),
    )
    .map((match) => ({
      start: match.index,
      text: match[0],
      cost: match[0].indexOf("@", 1),
    }));
  return [...links, ...mentions].sort((a, b) => a.start - b.start);
};

/** Splits text into pieces that can't be cut, each with its cost on a platform. */
export const unitsOf = (text: string, rule: CountRule): Unit[] => {
  const units: Unit[] = [];
  let from = 0;
  /** Adds the characters up to a place. */
  const addUntil = (end: number) => {
    if (end <= from) return;
    for (const character of graphemes(text.slice(from, end)))
      units.push({ text: character, cost: costOf(character, rule) });
  };
  for (const whole of wholes(text, rule)) {
    addUntil(whole.start);
    units.push({ text: whole.text, cost: whole.cost });
    from = whole.start + whole.text.length;
  }
  addUntil(text.length);
  return units;
};

/** Counts text the way a platform does. */
export const countFor = (text: string, rule: CountRule): number =>
  rule === "utf16"
    ? text.length
    : unitsOf(text, rule).reduce((sum, { cost }) => sum + cost, 0);

/** Divides text at a limit into the part that fits and the rest. */
export const cutAt = (
  text: string,
  limit: number,
  rule: CountRule,
): { fits: string; rest: string } => {
  let [used, end] = [0, 0];
  for (const unit of unitsOf(text, rule)) {
    if (used + unit.cost > limit) break;
    used += unit.cost;
    end += unit.text.length;
  }
  return { fits: text.slice(0, end), rest: text.slice(end) };
};

/** Gives the part of a post that is seen before "more", or undefined when all of it is. */
export const foldText = (text: string, fold: Fold): string | undefined => {
  const lines = text.split("\n");
  const byLines = lines.slice(0, fold.lines).join("\n");
  const shown = graphemes(byLines).slice(0, fold.characters).join("");
  // An empty Braille cell holds lines open and looks like a space.
  return shown.length < text.trimEnd().length
    ? shown.replace(/[\s\u2800]+$/u, "")
    : undefined;
};
