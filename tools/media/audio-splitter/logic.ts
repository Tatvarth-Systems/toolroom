import type { Range } from "../_kit/types";

/** Finds moments to cut in the middle of pauses, so that no part gets shorter than wanted. */
export const cutsInPauses = (
  pauses: readonly Range[],
  duration: number,
  /** Shortest part, in seconds. */
  shortest: number,
): number[] => {
  const cuts: number[] = [];
  let from = 0;
  for (const { start, end } of pauses) {
    // Silence before the first and after the last sound divides nothing.
    if (start <= 0 || end >= duration - 0.05) continue;
    const middle = (start + end) / 2;
    if (middle - from < shortest || duration - middle < shortest) continue;
    cuts.push(middle);
    from = middle;
  }
  return cuts;
};
