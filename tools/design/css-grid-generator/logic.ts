import { px } from "../_kit/css";
import { tokenName } from "../_kit/export-colors";

/** A block that covers one or more cells. Positions count from 0. */
export type Area = {
  id: number;
  name: string;
  column: number;
  row: number;
  wide: number;
  tall: number;
};

export type Cell = { column: number; row: number };

export type GridSettings = {
  columns: readonly string[];
  rows: readonly string[];
  areas: readonly Area[];
  columnGap: number;
  rowGap: number;
  /** Places blocks by name or by line number. */
  placement: "names" | "lines";
  /** Puts blocks under each other on narrow screens. */
  stack: boolean;
  /** Makes the grid at least as tall as the screen. */
  fullHeight: boolean;
};

export const MAX_TRACKS = 12;

const LENGTH = String.raw`(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|ch|vw|vh|%)|0`;
const SIDE = `(?:${LENGTH}|auto|min-content|max-content)`;
const FLEX = String.raw`(?:\d+(?:\.\d+)?|\.\d+)fr`;
const TRACK = new RegExp(
  String.raw`^(?:${SIDE}|${FLEX}|minmax\(\s*${SIDE}\s*,\s*(?:${SIDE}|${FLEX})\s*\)|fit-content\(\s*(?:${LENGTH})\s*\))$`,
);

/** Tells whether a text is a size that a column or row can have. */
export const isTrack = (text: string): boolean => TRACK.test(text.trim());

/** Writes sizes as a list, with repeat() for three or more equal ones in a row. */
export const trackList = (tracks: readonly string[]): string => {
  const runs: { size: string; count: number }[] = [];
  for (const track of tracks) {
    const size = track.trim();
    const last = runs.at(-1);
    if (last?.size === size) last.count += 1;
    else runs.push({ size, count: 1 });
  }
  return runs
    .map(({ size, count }) =>
      count > 2
        ? `repeat(${count}, ${size})`
        : Array<string>(count).fill(size).join(" "),
    )
    .join(" ");
};

/** Returns the block between two opposite corner cells. */
export const between = (a: Cell, b: Cell): Omit<Area, "id" | "name"> => ({
  column: Math.min(a.column, b.column),
  row: Math.min(a.row, b.row),
  wide: Math.abs(a.column - b.column) + 1,
  tall: Math.abs(a.row - b.row) + 1,
});

type Box = Pick<Area, "column" | "row" | "wide" | "tall">;

/** Tells whether two blocks share a cell. */
export const overlaps = (a: Box, b: Box): boolean =>
  a.column < b.column + b.wide &&
  b.column < a.column + a.wide &&
  a.row < b.row + b.tall &&
  b.row < a.row + a.tall;

/** Adjusts the blocks after a column or row was taken away; blocks that lose their last cell go too. */
export const withoutTrack = (
  areas: readonly Area[],
  axis: "column" | "row",
  index: number,
): Area[] => {
  const length = axis === "column" ? "wide" : "tall";
  return areas
    .map((area) => {
      if (index < area[axis]) return { ...area, [axis]: area[axis] - 1 };
      return index < area[axis] + area[length]
        ? { ...area, [length]: area[length] - 1 }
        : area;
    })
    .filter((area) => area[length] > 0);
};

const GRID = "layout";
// Words with a meaning of their own in grid-area, and the class of the grid itself.
const TAKEN = [
  GRID,
  "auto",
  "span",
  "none",
  "inherit",
  "initial",
  "unset",
  "revert",
  "default",
];

/** Gives each block a name that is safe in CSS and used only once, in reading order. */
export const namedAreas = (areas: readonly Area[]): Area[] => {
  const used = new Set(TAKEN);
  return areas
    .toSorted((a, b) => a.row - b.row || a.column - b.column)
    .map((area) => {
      const word = tokenName(area.name, "area");
      const base = /^\d/.test(word) ? `area-${word}` : word;
      let name = base;
      for (let i = 2; used.has(name); i += 1) name = `${base}-${i}`;
      used.add(name);
      return { ...area, name };
    });
};

/** Writes the lines a block lies between, e.g. "1 / 3", or only the first one when it covers one track. */
const lines = (start: number, length: number): string =>
  length === 1 ? String(start + 1) : `${start + 1} / ${start + length + 1}`;

/** Moves lines to the right. */
const indent = (text: string): string => text.replace(/^(?=.)/gm, "  ");

/** Writes a gap, with one number when both directions are equal. */
const gapValue = (row: number, column: number): string =>
  row === column ? px(row) : `${px(row)} ${px(column)}`;

/** Writes the CSS of a grid with placed blocks. */
export const gridCss = (settings: GridSettings): string => {
  const { columns, rows, columnGap, rowGap, placement, stack, fullHeight } =
    settings;
  const areas = namedAreas(settings.areas);
  const byName = placement === "names" && areas.length > 0;
  const shape = [
    `grid-template-columns: ${trackList(columns)};`,
    `grid-template-rows: ${trackList(rows)};`,
  ];
  if (byName) {
    const map = rows.map(
      (_, row) =>
        `"${columns
          .map(
            (__, column) =>
              areas.find((area) =>
                overlaps(area, { column, row, wide: 1, tall: 1 }),
              )?.name ?? ".",
          )
          .join(" ")}"`,
    );
    shape.push(`grid-template-areas:\n    ${map.join("\n    ")};`);
  }
  if (fullHeight) shape.push("min-height: 100dvh;");
  const base = [
    "display: grid;",
    ...(rowGap || columnGap ? [`gap: ${gapValue(rowGap, columnGap)};`] : []),
  ];
  const places = areas.map((area) =>
    byName
      ? `.${area.name} {\n  grid-area: ${area.name};\n}`
      : `.${area.name} {\n  grid-column: ${lines(area.column, area.wide)};\n  grid-row: ${lines(area.row, area.tall)};\n}`,
  );
  /** Writes the rule for the grid itself. */
  const rule = (parts: readonly string[]) =>
    `.${GRID} {\n  ${parts.join("\n  ")}\n}`;
  if (!stack) return [rule([...base, ...shape]), ...places].join("\n\n");
  return `${rule(base)}\n\n@media (min-width: 40rem) {\n${indent(
    [rule(shape), ...places].join("\n\n"),
  )}\n}`;
};

/** Writes the HTML of a grid with placed blocks, in reading order. */
export const gridHtml = (areas: readonly Area[]): string =>
  [
    `<div class="${GRID}">`,
    ...namedAreas(areas).map(
      ({ name }) => `  <div class="${name}">${name}</div>`,
    ),
    "</div>",
  ].join("\n");

export type CardSettings = {
  /** Narrowest a card may get, in pixels. */
  min: number;
  gap: number;
  /** Whether few cards stretch over the whole width or keep their size. */
  stretch: boolean;
};

/** Writes columns that adapt to the width without media queries. */
export const cardColumns = ({
  min,
  stretch,
}: Pick<CardSettings, "min" | "stretch">): string =>
  `repeat(${stretch ? "auto-fit" : "auto-fill"}, minmax(min(100%, ${px(min)}), 1fr))`;

/** Writes the CSS of a grid of cards. */
export const cardCss = (settings: CardSettings): string =>
  `.cards {\n  display: grid;\n  grid-template-columns: ${cardColumns(settings)};\n  gap: ${px(settings.gap)};\n}`;

/** Returns how many columns fit into a width. */
export const columnsAt = (
  width: number,
  { min, gap }: Pick<CardSettings, "min" | "gap">,
): number => Math.max(1, Math.floor((width + gap) / (min + gap)));
