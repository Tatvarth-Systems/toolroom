import { countFor } from "../_kit/count";
import { TEXT_LIMITS, type TextLimit } from "../_kit/platforms";
import { findHashtags, findMentions } from "../_kit/tags";

export type Kind = "posts" | "titles" | "bios";

const TITLES = /title|headline/i;

/** Tells whether a limit is for a post, a title or a bio. */
export const kindOf = ({ part }: Pick<TextLimit, "part">): Kind =>
  part === "Bio" || part === "Headline"
    ? "bios"
    : TITLES.test(part)
      ? "titles"
      : "posts";

export type Check = TextLimit & { used: number; over: number };

/** Compares a text with every limit of one kind. Limits that are counted alike are counted once. */
export const checkAll = (text: string, kind: Kind): Check[] => {
  const counts = new Map<string, number>();
  return (TEXT_LIMITS as readonly TextLimit[])
    .filter((entry) => kindOf(entry) === kind)
    .map((entry) => {
      const used = counts.get(entry.count) ?? countFor(text, entry.count);
      counts.set(entry.count, used);
      return { ...entry, used, over: Math.max(0, used - entry.limit) };
    });
};

/** Counts the hashtags and mentions of a post. */
export const countTags = (
  text: string,
): { hashtags: number; mentions: number } => ({
  hashtags: findHashtags(text).length,
  mentions: findMentions(text).length,
});
