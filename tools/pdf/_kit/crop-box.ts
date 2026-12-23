import type { View } from "./placement";

export type Edge = keyof View;

/** Smallest width and height of an area, as a share of the page. */
const SMALLEST = 0.02;

/** Keeps a number between two others. */
const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

/** Moves some edges of an area, never past each other or off the page. */
export const moveEdges = (
  view: View,
  edges: readonly Edge[],
  across: number,
  down: number,
): View => {
  const next = { ...view };
  if (edges.includes("left"))
    next.left = clamp(view.left + across, 0, view.right - SMALLEST);
  if (edges.includes("right"))
    next.right = clamp(view.right + across, view.left + SMALLEST, 1);
  if (edges.includes("top"))
    next.top = clamp(view.top + down, 0, view.bottom - SMALLEST);
  if (edges.includes("bottom"))
    next.bottom = clamp(view.bottom + down, view.top + SMALLEST, 1);
  return next;
};

/** Moves a whole area and keeps it on the page. */
export const moveView = (view: View, across: number, down: number): View => {
  const x = clamp(across, -view.left, 1 - view.right);
  const y = clamp(down, -view.top, 1 - view.bottom);
  return {
    left: view.left + x,
    top: view.top + y,
    right: view.right + x,
    bottom: view.bottom + y,
  };
};

/** Makes an area from two opposite corners, or gives undefined when it is too small to have been meant. */
export const spanView = (
  [x0, y0]: readonly [number, number],
  [x1, y1]: readonly [number, number],
): View | undefined => {
  const [left, right] = [x0, x1]
    .map((at) => clamp(at, 0, 1))
    .sort((a, b) => a - b);
  const [top, bottom] = [y0, y1]
    .map((at) => clamp(at, 0, 1))
    .sort((a, b) => a - b);
  return right - left < SMALLEST || bottom - top < SMALLEST
    ? undefined
    : { left, top, right, bottom };
};
