import type { Change, PagePair, Stretch } from "./logic";
import { joinWords, type Word } from "./words";

export type ChangeKind = "added" | "removed" | "changed";

/** Says what happened at a place. */
export const kindOf = ({ before, after }: Change): ChangeKind =>
  before[0] === before[1]
    ? "added"
    : after[0] === after[1]
      ? "removed"
      : "changed";

export const KIND_LABELS: Record<ChangeKind, string> = {
  added: "Added",
  removed: "Removed",
  changed: "Changed",
};

/** Finds the page of a stretch of words. An empty one is on the page of the word before it. */
export const pageOf = (words: readonly Word[], [from]: Stretch): number =>
  words[Math.min(from, words.length - 1)]?.page ?? 0;

/** Finds the page of an empty stretch, which has no word of its own. */
const pageNear = (words: readonly Word[], [from]: Stretch): number =>
  words[Math.max(0, from - 1)]?.page ?? 0;

/** Finds the two pages on which a change is seen. */
export const pagesOfChange = (
  change: Change,
  before: readonly Word[],
  after: readonly Word[],
): Required<PagePair> => ({
  before: (kindOf(change) === "added" ? pageNear : pageOf)(
    before,
    change.before,
  ),
  after: (kindOf(change) === "removed" ? pageNear : pageOf)(
    after,
    change.after,
  ),
});

/** Lists changes as rows of a table, for a spreadsheet. */
export const changeRows = (
  changes: readonly Change[],
  before: readonly Word[],
  after: readonly Word[],
): string[][] => [
  ["Number", "Kind", "Old page", "Old text", "New page", "New text"],
  ...changes.map((change, index) => {
    const pages = pagesOfChange(change, before, after);
    const [old, fresh] = [
      joinWords(before.slice(...change.before)),
      joinWords(after.slice(...change.after)),
    ];
    return [
      String(index + 1),
      KIND_LABELS[kindOf(change)],
      old && String(pages.before + 1),
      old,
      fresh && String(pages.after + 1),
      fresh,
    ];
  }),
];
