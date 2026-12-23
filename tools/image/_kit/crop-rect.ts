import type { Rect, Size } from "./size-plan";

export type Side = "left" | "right" | "top" | "bottom";

/** Smallest side of an area, in pixels. */
const SMALLEST = 8;

/** Keeps a number between two others. */
const clamp = (value: number, low: number, high: number): number =>
  Math.min(Math.max(value, low), Math.max(low, high));

/** Rounds an area to whole pixels inside of the picture. */
export const snapRect = (rect: Rect, bounds: Size): Rect => {
  const width = clamp(Math.round(rect.width), 1, bounds.width);
  const height = clamp(Math.round(rect.height), 1, bounds.height);
  return {
    width,
    height,
    x: clamp(Math.round(rect.x), 0, bounds.width - width),
    y: clamp(Math.round(rect.y), 0, bounds.height - height),
  };
};

/** Moves an area and keeps it on the picture. */
export const moveRect = (
  rect: Rect,
  across: number,
  down: number,
  bounds: Size,
): Rect => ({
  ...rect,
  x: clamp(rect.x + across, 0, bounds.width - rect.width),
  y: clamp(rect.y + down, 0, bounds.height - rect.height),
});

/** Moves some sides of an area. With a ratio, width divided by height, the shape stays and the opposite side or corner holds still. */
export const dragSides = (
  rect: Rect,
  sides: readonly Side[],
  across: number,
  down: number,
  bounds: Size,
  ratio?: number,
): Rect => {
  const smallest = Math.min(SMALLEST, bounds.width, bounds.height);
  let left = rect.x;
  let top = rect.y;
  let right = rect.x + rect.width;
  let bottom = rect.y + rect.height;
  if (sides.includes("left")) left = clamp(left + across, 0, right - smallest);
  if (sides.includes("right"))
    right = clamp(right + across, left + smallest, bounds.width);
  if (sides.includes("top")) top = clamp(top + down, 0, bottom - smallest);
  if (sides.includes("bottom"))
    bottom = clamp(bottom + down, top + smallest, bounds.height);
  if (!ratio)
    return { x: left, y: top, width: right - left, height: bottom - top };

  const isAcross = sides.includes("left") || sides.includes("right");
  const isDown = sides.includes("top") || sides.includes("bottom");
  // At a corner, the direction in which the pointer went further decides.
  let width =
    isAcross && isDown
      ? Math.max(right - left, (bottom - top) * ratio)
      : isAcross
        ? right - left
        : (bottom - top) * ratio;
  // How far the area can grow from the point that holds still.
  const middleX = rect.x + rect.width / 2;
  const middleY = rect.y + rect.height / 2;
  const roomX = sides.includes("left")
    ? rect.x + rect.width
    : sides.includes("right")
      ? bounds.width - rect.x
      : 2 * Math.min(middleX, bounds.width - middleX);
  const roomY = sides.includes("top")
    ? rect.y + rect.height
    : sides.includes("bottom")
      ? bounds.height - rect.y
      : 2 * Math.min(middleY, bounds.height - middleY);
  width = Math.min(width, roomX, roomY * ratio);
  const height = width / ratio;
  return {
    width,
    height,
    x: sides.includes("left")
      ? rect.x + rect.width - width
      : sides.includes("right")
        ? rect.x
        : middleX - width / 2,
    y: sides.includes("top")
      ? rect.y + rect.height - height
      : sides.includes("bottom")
        ? rect.y
        : middleY - height / 2,
  };
};

/** Gives an area another shape around the same center, as large as fits on the picture and about as large as before. */
export const reshapeRect = (rect: Rect, ratio: number, bounds: Size): Rect => {
  const area = rect.width * rect.height;
  const width = Math.min(
    Math.sqrt(area * ratio),
    bounds.width,
    bounds.height * ratio,
  );
  const height = width / ratio;
  return moveRect(
    {
      x: rect.x + (rect.width - width) / 2,
      y: rect.y + (rect.height - height) / 2,
      width,
      height,
    },
    0,
    0,
    bounds,
  );
};
