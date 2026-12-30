/** Where the width of a peak was measured: at half its height, or at the baseline between tangents. */
export type WidthAt = "half" | "base";

export type Peak = { time: number; width: number };

// Factors of the harmonised chapter (USP <621>, Ph. Eur. 2.2.46, JP 2.00) for widths at half height,
// and of the older tangent method for widths at the baseline. Read 30 December 2026.
const PLATES = { half: 5.54, base: 16 };
const RESOLUTION = { half: 1.18, base: 2 };

/** Returns the plate number of a peak. */
export const platesOf = ({ time, width }: Peak, at: WidthAt): number =>
  PLATES[at] * (time / width) ** 2;

/** Returns the resolution between two peaks. */
export const resolutionOf = (first: Peak, second: Peak, at: WidthAt): number =>
  (RESOLUTION[at] * Math.abs(second.time - first.time)) /
  (first.width + second.width);

/** Returns the symmetry or tailing factor from the width at 5% of the height and its front part. */
export const tailingOf = (width: number, front: number): number =>
  width / (2 * front);

/** Returns the retention factor from the retention time and the hold-up time. */
export const retentionOf = (time: number, holdUp: number): number =>
  (time - holdUp) / holdUp;

/** Student's t for 90% (two-sided) with 2 to 5 degrees of freedom, by number of injections. */
const T90: Record<number, number> = { 3: 2.92, 4: 2.353, 5: 2.132, 6: 2.015 };

/**
 * Returns the highest RSD in percent that the harmonised chapter permits for the assay of a pure
 * substance when the monograph states none. Only defined for 3 to 6 injections.
 */
export const permittedRsd = (
  upperLimit: number,
  injections: number,
): number | undefined => {
  const t = T90[injections];
  return t && upperLimit > 100
    ? (0.349 * (upperLimit - 100) * Math.sqrt(injections)) / t
    : undefined;
};
