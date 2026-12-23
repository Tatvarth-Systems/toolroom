import type { Size } from "../_kit/paper";
import type { Box, Mark, MarkPictures, Point } from "../_marks/marks";
import { textBox, wrapText, type Measure } from "../_marks/measure";
import type { Stamp } from "../_marks/stamp";

/** Something the visitor put on a page. */
export type Item = {
  id: number;
  page: number;
  mark: Mark;
  /** For text: what was typed, and how wide a line may get before it is broken. */
  text?: { value: string; width: number };
  /** What it is called, e.g. "Signature". */
  label: string;
};

/** Marks an area that will be taken out. One can look through it until then. */
export const redaction = (box: Box): Mark => ({
  kind: "shape",
  shape: "box",
  ...box,
  thickness: 0,
  fill: "#000000",
  opacity: 0.7,
});

/** Smallest side of something that can be resized, in points. */
const SMALLEST = 4;

/** Keeps a number between two others. */
export const clamp = (value: number, low: number, high: number): number =>
  Math.min(Math.max(value, low), Math.max(low, high));

/** Finds the area a mark takes up. */
export const boundsOf = (mark: Mark, measure?: Measure): Box => {
  if (mark.kind === "text") return textBox(mark, measure);
  if (mark.kind !== "line") {
    const { x, y, width, height } = mark;
    return { x, y, width, height };
  }
  const [x0, x1] = [mark.from[0], mark.to[0]].sort((a, b) => a - b);
  const [y0, y1] = [mark.from[1], mark.to[1]].sort((a, b) => a - b);
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
};

/** Moves a mark. What a replaced text covers stays where it is. */
export const moveMark = (mark: Mark, across: number, down: number): Mark =>
  mark.kind === "line"
    ? {
        ...mark,
        from: [mark.from[0] + across, mark.from[1] + down],
        to: [mark.to[0] + across, mark.to[1] + down],
      }
    : { ...mark, x: mark.x + across, y: mark.y + down };

/** Shortens a move so that at least the middle of a mark stays on its page. */
export const limitMove = (
  { x, y, width, height }: Box,
  size: Size,
  across: number,
  down: number,
): Point => {
  const [middleX, middleY] = [x + width / 2, y + height / 2];
  return [
    clamp(across, -middleX, size.width - middleX),
    clamp(down, -middleY, size.height - middleY),
  ];
};

/** Whether the sides of something keep their proportion when it is resized. */
const keepsShape = (mark: Mark): boolean =>
  mark.kind === "picture" || mark.kind === "ink" || mark.kind === "text";

/** A corner to pull at: 0 or 1 for left or right, and for top or bottom. */
export type Corner = readonly [0 | 1, 0 | 1];

/** Resizes an item by pulling at a corner; the opposite one stays in place. */
export const resizeItem = (
  item: Item,
  [right, low]: Corner,
  across: number,
  down: number,
  measure?: Measure,
): Item => {
  const { mark } = item;
  if (mark.kind === "line") return item;
  const box = boundsOf(mark, measure);
  let width = Math.max(SMALLEST, box.width + (right ? across : -across));
  let height = Math.max(SMALLEST, box.height + (low ? down : -down));
  if (keepsShape(mark)) {
    const scale = Math.max(width / box.width, height / box.height);
    [width, height] = [box.width * scale, box.height * scale];
  }
  const x = right ? box.x : box.x + box.width - width;
  const y = low ? box.y : box.y + box.height - height;
  if (mark.kind !== "text")
    return { ...item, mark: { ...mark, x, y, width, height } };
  const size = clamp((mark.size * width) / box.width, 4, 200);
  const scale = size / mark.size;
  return {
    ...item,
    text: item.text && { ...item.text, width: item.text.width * scale },
    mark: {
      ...mark,
      size,
      x: right ? mark.x : box.x + box.width - box.width * scale,
      y:
        (low ? box.y : box.y + box.height - box.height * scale) +
        (mark.y - box.y) * scale,
    },
  };
};

/** Changes a text item and breaks its lines anew. */
export const setText = (
  item: Item,
  change: Partial<{ value: string; width: number }>,
  measure?: Measure,
): Item => {
  if (item.mark.kind !== "text" || !item.text) return item;
  const text = { ...item.text, ...change };
  return {
    ...item,
    text,
    mark: {
      ...item.mark,
      lines: wrapText(text.value, item.mark, text.width, measure),
    },
  };
};

/** Puts a copy of an item on every other page, in the same part of the page. */
export const repeatItem = (
  item: Item,
  sizes: readonly Size[],
  nextId: () => number,
): Item[] => {
  const own = sizes[item.page];
  return sizes.flatMap((size, page) =>
    page === item.page
      ? []
      : [
          {
            ...item,
            id: nextId(),
            page,
            mark: moveMark(
              item.mark,
              ...placeAlike(boundsOf(item.mark), own, size),
            ),
          },
        ],
  );
};

/** Works out the move that brings an area to the same part of a page of another size, keeping its distance to the nearest edges. */
const placeAlike = (
  { x, y, width, height }: Box,
  from: Size,
  to: Size,
): Point => [
  x + width / 2 > from.width / 2 ? to.width - from.width : 0,
  y + height / 2 > from.height / 2 ? to.height - from.height : 0,
];

/** Sorts items into marks for each page, in the order in which they were added. */
export const toStamps = (items: readonly Item[]): Stamp[] =>
  [...new Set(items.map(({ page }) => page))]
    .sort((a, b) => a - b)
    .map((page) => ({
      page,
      marks: items.filter((item) => item.page === page).map(({ mark }) => mark),
    }));

/** Lists the pictures that items use. */
export const picturesIn = (
  items: readonly Item[],
): Set<keyof MarkPictures & string> =>
  new Set(
    items.flatMap(({ mark }) =>
      mark.kind === "picture" ? [mark.picture] : [],
    ),
  );
