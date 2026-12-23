import { px } from "../_kit/css";

export const DIRECTIONS = [
  { value: "row", label: "Row" },
  { value: "column", label: "Column" },
  { value: "row-reverse", label: "Row, reversed" },
  { value: "column-reverse", label: "Column, reversed" },
] as const;

export const JUSTIFY = [
  { value: "flex-start", label: "At the start" },
  { value: "center", label: "Centered" },
  { value: "flex-end", label: "At the end" },
  { value: "space-between", label: "Space between" },
  { value: "space-around", label: "Space around" },
  { value: "space-evenly", label: "Even space" },
] as const;

export const ALIGN = [
  { value: "stretch", label: "Stretched" },
  { value: "flex-start", label: "At the start" },
  { value: "center", label: "Centered" },
  { value: "flex-end", label: "At the end" },
  { value: "baseline", label: "Text on one line" },
] as const;

export const ALIGN_LINES = [
  { value: "normal", label: "Stretched" },
  ...JUSTIFY,
] as const;

export const ALIGN_SELF = [
  { value: "auto", label: "Like the others" },
  ...ALIGN,
] as const;

type Value<T extends readonly { value: string }[]> = T[number]["value"];

export type Box = {
  direction: Value<typeof DIRECTIONS>;
  justify: Value<typeof JUSTIFY>;
  align: Value<typeof ALIGN>;
  lines: Value<typeof ALIGN_LINES>;
  wrap: boolean;
  gap: number;
  /** Smallest height in pixels; 0 leaves it to the content. */
  height: number;
};

export type Item = {
  id: number;
  label: string;
  grow: number;
  shrink: number;
  /** Starting size in pixels, or none for the size of the content. */
  basis?: number;
  self: Value<typeof ALIGN_SELF>;
  order: number;
  /** Takes all free space before the item, which pushes it to the end. */
  push: boolean;
};

export const MAX_ITEMS = 12;

/** Returns an item as it is without any settings. */
export const plainItem = (id: number, label: string): Item => ({
  id,
  label,
  grow: 0,
  shrink: 1,
  self: "auto",
  order: 0,
  push: false,
});

export type Declaration = readonly [property: string, value: string];

/** Lists what the container needs, without values that are the default anyway. */
export const boxStyle = (box: Box): Declaration[] => {
  const all: [...Declaration, boolean][] = [
    ["display", "flex", true],
    ["flex-direction", box.direction, box.direction !== "row"],
    ["flex-wrap", "wrap", box.wrap],
    ["justify-content", box.justify, box.justify !== "flex-start"],
    ["align-items", box.align, box.align !== "stretch"],
    ["align-content", box.lines, box.wrap && box.lines !== "normal"],
    ["gap", px(box.gap), box.gap > 0],
    ["min-height", px(box.height), box.height > 0],
  ];
  return all.filter(([, , used]) => used).map(([name, value]) => [name, value]);
};

/** Tells whether items run from top to bottom. */
export const isColumn = (box: Pick<Box, "direction">): boolean =>
  box.direction.startsWith("column");

/** Returns the side of an item that faces the start of its row or column. */
const startSide = (direction: Box["direction"]): string =>
  ({
    row: "margin-left",
    "row-reverse": "margin-right",
    column: "margin-top",
    "column-reverse": "margin-bottom",
  })[direction];

/** Lists what an item needs, without values that are the default anyway. */
export const itemStyle = (
  item: Item,
  direction: Box["direction"],
): Declaration[] => {
  const { grow, shrink, basis, self, order, push } = item;
  const all: [...Declaration, boolean][] = [
    [
      "flex",
      `${grow} ${shrink} ${basis === undefined ? "auto" : px(basis)}`,
      grow !== 0 || shrink !== 1 || basis !== undefined,
    ],
    ["align-self", self, self !== "auto"],
    ["order", String(order), order !== 0],
    [startSide(direction), "auto", push],
  ];
  return all.filter(([, , used]) => used).map(([name, value]) => [name, value]);
};

/** Turns declarations into a style for the preview. */
export const asStyle = (
  declarations: readonly Declaration[],
): Record<string, string> =>
  Object.fromEntries(
    declarations.map(([name, value]) => [
      name.replace(/-(.)/g, (_, letter: string) => letter.toUpperCase()),
      value,
    ]),
  );

/** Writes a rule. */
const rule = (selector: string, declarations: readonly Declaration[]): string =>
  `${selector} {\n${declarations
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n")}\n}`;

/** Writes the CSS. Rules that would be the same for every item are written once. */
export const flexCss = (box: Box, items: readonly Item[]): string => {
  const styles = items.map((item) => itemStyle(item, box.direction));
  const texts = styles.map((style) => JSON.stringify(style));
  const same = items.length > 1 && texts.every((text) => text === texts[0]);
  const rules = same
    ? styles[0].length
      ? [rule(".row > *", styles[0])]
      : []
    : styles.flatMap((style, index) =>
        style.length ? [rule(`.row > :nth-child(${index + 1})`, style)] : [],
      );
  return [rule(".row", boxStyle(box)), ...rules].join("\n\n");
};

/** Makes text safe inside HTML. */
const escapeHtml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Writes the HTML. */
export const flexHtml = (items: readonly Item[]): string =>
  `<div class="row">\n${items
    .map(({ label }) => `  <div>${escapeHtml(label)}</div>`)
    .join("\n")}\n</div>`;
