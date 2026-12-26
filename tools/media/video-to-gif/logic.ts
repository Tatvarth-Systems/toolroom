import type { Range } from "../_kit/types";

/** Longest part of a video that becomes a GIF, in seconds. */
export const LONGEST = 60;

/** Lists the moments of the video that are shown, evenly spaced. */
export const planMoments = (
  { start, end }: Range,
  /** Milliseconds each picture is shown. */
  delay: number,
  speed: number,
): number[] => {
  const step = (delay / 1000) * speed;
  const count = Math.max(1, Math.round((end - start) / step));
  return Array.from({ length: count }, (_, index) => start + index * step);
};

/** Difference in a color, out of 255, that nobody notices from one picture to the next. */
const UNSEEN = 6;

/**
 * Clears all pixels that look the same as before, since a GIF can let the last picture shine through.
 * `shown` holds what is on the screen and is brought up to date. Gives the number of pixels that changed.
 */
export const keepChanges = (
  data: Uint8ClampedArray,
  shown: Uint8ClampedArray,
): number => {
  let changed = 0;
  for (let at = 0; at < data.length; at += 4) {
    if (
      Math.abs(data[at] - shown[at]) <= UNSEEN &&
      Math.abs(data[at + 1] - shown[at + 1]) <= UNSEEN &&
      Math.abs(data[at + 2] - shown[at + 2]) <= UNSEEN
    ) {
      data[at + 3] = 0;
      continue;
    }
    shown[at] = data[at];
    shown[at + 1] = data[at + 1];
    shown[at + 2] = data[at + 2];
    changed += 1;
  }
  return changed;
};
