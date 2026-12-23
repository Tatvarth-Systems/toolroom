import type { Size } from "../_kit/paper";

/** Space around pages, in pixels. */
export const GAP = 16;

/** Widest a page gets at normal size, in pixels. */
const WIDEST = 820;

export type StackLayout = {
  /** Pixels for each point. */
  scale: number;
  tops: readonly number[];
  height: number;
  width: number;
};

/** Works out where each page lies when they are shown below each other. */
export const layOutPages = (
  sizes: readonly Size[],
  room: number,
  zoom: number,
): StackLayout => {
  const widest = sizes.reduce((most, { width }) => Math.max(most, width), 1);
  const scale =
    (Math.max(50, Math.min(WIDEST, room - GAP * 2)) / widest) * zoom;
  const tops: number[] = [];
  let top = GAP;
  for (const { height } of sizes) {
    tops.push(top);
    top += height * scale + GAP;
  }
  return { scale, tops, height: top, width: widest * scale + GAP * 2 };
};

/** Finds the last page that starts above a height. */
export const pageAt = (tops: readonly number[], height: number): number => {
  let [low, high] = [0, tops.length - 1];
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (tops[middle] <= height) low = middle;
    else high = middle - 1;
  }
  return Math.max(0, low);
};
