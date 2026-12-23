import { growView, joinViews } from "../_kit/ink-bounds";
import { MM, type Size } from "../_kit/paper";
import { WHOLE, type Cut, type View } from "../_kit/placement";

/** Which pages share one crop. */
export type Sharing = "all" | "sides" | "each";

/** Crops by the key of the pages that share them. */
export type Crops = Readonly<Record<string, View>>;

/** Names the group of pages that a page shares its crop with. */
export const groupOf = (page: number, sharing: Sharing): string =>
  ({ all: "all", sides: page % 2 ? "even" : "odd", each: String(page) })[
    sharing
  ];

/** Whether an area is the whole page. */
export const isWhole = ({ left, top, right, bottom }: View): boolean =>
  left <= 0 && top <= 0 && right >= 1 && bottom >= 1;

/** Lists what each page of the new file shows. */
export const planCrops = (
  count: number,
  crops: Crops,
  sharing: Sharing,
): Cut[] =>
  Array.from({ length: count }, (_, page) => {
    const view = crops[groupOf(page, sharing)] ?? WHOLE;
    return isWhole(view) ? { page } : { page, view };
  });

/** Finds the crops that take off empty edges but leave a margin, in millimeters. Pages of one group keep the same crop, large enough for all of them. */
export const trimEdges = (
  sizes: readonly Size[],
  printed: readonly (View | undefined)[],
  sharing: Sharing,
  margin: number,
): Crops => {
  const groups = new Map<string, View | undefined>();
  sizes.forEach(({ width, height }, page) => {
    const area = printed[page];
    if (!area) return;
    const roomy = growView(area, [
      (margin * MM) / width,
      (margin * MM) / height,
    ]);
    const key = groupOf(page, sharing);
    groups.set(key, joinViews([groups.get(key), roomy]));
  });
  return Object.fromEntries(
    [...groups].flatMap(([key, view]) => (view ? [[key, view]] : [])),
  );
};

/** Measures how much is taken off each edge of a page, in millimeters. */
export const readEdges = (
  { width, height }: Size,
  { left, top, right, bottom }: View,
) => ({
  top: (top * height) / MM,
  right: ((1 - right) * width) / MM,
  bottom: ((1 - bottom) * height) / MM,
  left: (left * width) / MM,
});
