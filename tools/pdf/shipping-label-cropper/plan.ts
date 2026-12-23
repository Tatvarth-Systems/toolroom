import { growView, joinViews } from "../_kit/ink-bounds";
import { flip, MM, PAPERS, toPoints, type Size } from "../_kit/paper";
import type { View } from "../_kit/placement";
import { gridCells, placePage, viewSize, type Sheet } from "../_kit/sheet-plan";

/** Label sizes in millimeters, upright. */
export const LABELS = [
  { value: "4x6", label: "4 × 6 in", width: 101.6, height: 152.4 },
  { value: "100x150", label: "100 × 150 mm", width: 100, height: 150 },
  { value: "3x5", label: "3 × 5 in", width: 76.2, height: 127 },
  { value: "4x4", label: "4 × 4 in", width: 101.6, height: 101.6 },
  { value: "a6", label: "A6", width: 105, height: 148 },
] as const;

export type LabelName = (typeof LABELS)[number]["value"];

/** How labels lie on the pages of the file. */
export const LAYOUTS = [
  { value: "one", label: "One per page" },
  { value: "two", label: "Two" },
  { value: "four", label: "Four" },
] as const;

export type Layout = (typeof LAYOUTS)[number]["value"];

/** Parts of a page that hold one label each. */
export const CELLS: Record<Exclude<Layout, "one">, readonly View[]> = {
  two: [
    { left: 0, top: 0, right: 1, bottom: 0.5 },
    { left: 0, top: 0.5, right: 1, bottom: 1 },
  ],
  four: [
    { left: 0, top: 0, right: 0.5, bottom: 0.5 },
    { left: 0.5, top: 0, right: 1, bottom: 0.5 },
    { left: 0, top: 0.5, right: 0.5, bottom: 1 },
    { left: 0.5, top: 0.5, right: 1, bottom: 1 },
  ],
};

/** A label found on a page. */
export type Label = { page: number; view: View };

/** Lists the labels in a file. Parts without any print hold no label and are left out. */
export const findLabels = (
  sizes: readonly Size[],
  /** The printed area of each cell on each page. */
  printed: readonly (readonly (View | undefined)[])[],
  pages: readonly number[],
): Label[] =>
  pages.flatMap((page) =>
    (printed[page] ?? []).flatMap((view) =>
      view
        ? [
            {
              page,
              view: growView(view, [
                MM / sizes[page].width,
                MM / sizes[page].height,
              ]),
            },
          ]
        : [],
    ),
  );

/** Suggests where the label is: the printed part of the top half, the same on every page. */
export const suggestLabel = (
  printed: readonly (readonly (View | undefined)[])[],
): View => joinViews(printed.map(([top]) => top)) ?? CELLS.two[0];

export type LabelPaper = { size: LabelName } | { perSheet: 2 | 4 };

/** Puts labels on paper: one on each label, or several on A4 sheets of stickers. */
export const planLabels = (
  sizes: readonly Size[],
  labels: readonly Label[],
  paper: LabelPaper,
  margin: number,
): Sheet[] => {
  if ("size" in paper) {
    const upright = toPoints(LABELS.find(({ value }) => value === paper.size)!);
    return labels.map(({ page, view }) => {
      const area = {
        x: margin,
        y: margin,
        width: upright.width - 2 * margin,
        height: upright.height - 2 * margin,
      };
      return {
        ...upright,
        items: [placePage(page, sizes[page], area, { view, mayTurn: true })],
      };
    });
  }
  const sheet = toPoints(PAPERS[0]);
  const grid =
    paper.perSheet === 4 ? { columns: 2, rows: 2 } : { columns: 1, rows: 2 };
  const cells = gridCells(sheet, grid, { margin: 0, gap: 0 }).map(
    ({ x, y, width, height }) => ({
      x: x + margin,
      y: y + margin,
      width: width - 2 * margin,
      height: height - 2 * margin,
    }),
  );
  return Array.from(
    { length: Math.ceil(labels.length / cells.length) },
    (_, index) => ({
      ...sheet,
      items: labels
        .slice(index * cells.length, (index + 1) * cells.length)
        .map(({ page, view }, place) =>
          placePage(page, sizes[page], cells[place], { view, mayTurn: true }),
        ),
    }),
  );
};

/** Tells how large a label gets compared with the original, for a warning when a barcode shrinks. */
export const labelScale = (
  sizes: readonly Size[],
  [sheet]: readonly Sheet[],
): number => {
  const [item] = sheet?.items ?? [];
  if (!item) return 1;
  const seen = viewSize(sizes[item.page], item.view);
  const { width } = item.turn ? flip(seen) : seen;
  return item.box.width / width;
};
