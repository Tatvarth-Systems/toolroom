import type { View } from "../_kit/placement";

/** What the two halves of a sheet are. */
export type SheetKind = "book" | "right-to-left" | "booklet";

/** A page of the new file: a whole old page, or the part of it that is seen. */
export type Cut = { page: number; view?: View };

export type CutOptions = {
  /** Page indexes to cut. The others stay whole. */
  chosen: ReadonlySet<number>;
  /** Where to cut, as a share of the width or height. */
  place: number;
  /** Cuts between top and bottom, not between left and right. */
  across: boolean;
  kind: SheetKind;
};

/** Lists the pages of the new file in reading order. */
export const planCuts = (
  count: number,
  { chosen, place, across, kind }: CutOptions,
): Cut[] => {
  const first: View = across
    ? { left: 0, top: 0, right: 1, bottom: place }
    : { left: 0, top: 0, right: place, bottom: 1 };
  const second: View = across
    ? { left: 0, top: place, right: 1, bottom: 1 }
    : { left: place, top: 0, right: 1, bottom: 1 };
  const pages = Array.from({ length: count }, (_, page) => page);
  if (kind !== "booklet")
    return pages.flatMap((page): Cut[] => {
      if (!chosen.has(page)) return [{ page }];
      const halves = [
        { page, view: first },
        { page, view: second },
      ];
      return kind === "right-to-left" ? halves.reverse() : halves;
    });

  // Sides of a booklet pair the outermost pages: 8 and 1, then 2 and 7, then 6 and 3.
  const sides = pages.filter((page) => chosen.has(page));
  const cuts: Cut[] = [];
  sides.forEach((page, side) => {
    const [low, high] = [side, sides.length * 2 - 1 - side];
    const [left, right] = side % 2 ? [low, high] : [high, low];
    cuts[left] = { page, view: first };
    cuts[right] = { page, view: second };
  });
  return cuts;
};

/** Finds the pages that are wider than tall, which is how two book pages look in one scan. */
export const widePages = (
  sizes: readonly { width: number; height: number }[],
): number[] =>
  sizes.flatMap(({ width, height }, page) => (width > height ? [page] : []));
