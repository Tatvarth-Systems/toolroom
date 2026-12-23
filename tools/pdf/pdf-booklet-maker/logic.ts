import { flip, type Size } from "../_kit/paper";
import { placePage, turnOver, type Sheet } from "../_kit/sheet-plan";

export type BookletOptions = {
  /** Upright paper in points. It is used lying and folded in the middle. */
  paper: Size;
  rightToLeft?: boolean;
  /** Paper sheets in each folded section; 0 folds everything together. */
  sectionSheets?: number;
  /** Puts empty pages before the last page, so that it stays the back cover. */
  keepBackCover?: boolean;
  /** Empty edge and extra room at the fold, in points. */
  margin: number;
  fold: number;
  /** Turns the backs upside down, for printers that flip on the long edge. */
  flipLongEdge?: boolean;
};

/** Adds empty pages until the number can be folded, which takes four pages for each sheet. */
export const fillUp = (
  count: number,
  keepBackCover = false,
): (number | undefined)[] => {
  const pages: (number | undefined)[] = Array.from(
    { length: count },
    (_, page) => page,
  );
  const empty = Array<undefined>((4 - (count % 4)) % 4).fill(undefined);
  return keepBackCover && count > 1
    ? [...pages.slice(0, -1), ...empty, ...pages.slice(-1)]
    : [...pages, ...empty];
};

/** Orders the pages of one folded section: for each side of each sheet, what is left and right of the fold. */
export const foldSection = <Page>(pages: readonly Page[]): [Page, Page][] =>
  Array.from({ length: pages.length / 2 }, (_, side) => {
    const [low, high] = [pages[side], pages[pages.length - 1 - side]];
    return side % 2 ? [low, high] : [high, low];
  });

/** Lays the pages of a file out as a booklet: front, back, front, back and so on. */
export const planBooklet = (
  sizes: readonly Size[],
  {
    paper,
    rightToLeft,
    sectionSheets = 0,
    keepBackCover,
    margin,
    fold,
    flipLongEdge,
  }: BookletOptions,
): Sheet[] => {
  const sheet = paper.width >= paper.height ? paper : flip(paper);
  const half = {
    y: margin,
    width: sheet.width / 2 - margin - fold,
    height: sheet.height - 2 * margin,
  };
  const areas = [
    { ...half, x: margin },
    { ...half, x: sheet.width / 2 + fold },
  ];
  const pages = fillUp(sizes.length, keepBackCover);
  const length = sectionSheets ? sectionSheets * 4 : pages.length;
  const sides = Array.from(
    { length: Math.ceil(pages.length / length) },
    (_, index) =>
      foldSection(pages.slice(index * length, (index + 1) * length)),
  ).flat();
  return sides.map((pair, side) => {
    const [left, right] = rightToLeft ? pair.toReversed() : pair;
    const made: Sheet = {
      ...sheet,
      items: [left, right].flatMap((page, index) =>
        page === undefined ? [] : [placePage(page, sizes[page], areas[index])],
      ),
    };
    return flipLongEdge && side % 2 ? turnOver(made) : made;
  });
};
