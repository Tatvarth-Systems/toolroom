import { fadeGain } from "../_kit/blocks";
import type { Range } from "../_kit/types";

/** Whether the marked part stays or goes. */
export type Mode = "keep" | "remove";

/** Shorter leftovers than this, in seconds, are only slips of the hand. */
const CRUMB = 0.02;

/** Lists the parts of a recording that stay, in order. */
export const keptRanges = (
  { start, end }: Range,
  mode: Mode,
  duration: number,
): Range[] =>
  (mode === "keep"
    ? [{ start, end }]
    : [
        { start: 0, end: start },
        { start: end, end: duration },
      ]
  ).filter((range) => range.end - range.start > CRUMB);

/** Adds up the length of all parts. */
export const totalOf = (ranges: readonly Range[]): number =>
  ranges.reduce((sum, { start, end }) => sum + end - start, 0);

/** Gives the loudness of a moment of the original, so that fades can be heard before saving. */
export const gainAt = (
  time: number,
  ranges: readonly Range[],
  fadeIn: number,
  fadeOut: number,
): number => {
  let before = 0;
  for (const { start, end } of ranges) {
    if (time >= start && time <= end)
      return fadeGain(before + time - start, totalOf(ranges), fadeIn, fadeOut);
    before += end - start;
  }
  return 1;
};
