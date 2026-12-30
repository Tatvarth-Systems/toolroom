import { tValue } from "../_kit/distribution";
import { spreadOf } from "../_kit/statistics";

/**
 * Critical range factors f(n) for 2 to 20 results, 95 %. ISO 5725-6:1994, table 1, read in the
 * identical IS 15393 (Part 6):2003 on 2026-12-30.
 */
const RANGE_FACTORS = [
  2.8, 3.3, 3.6, 3.9, 4.0, 4.2, 4.3, 4.4, 4.5, 4.6, 4.6, 4.7, 4.7, 4.8, 4.8,
  4.9, 4.9, 5.0, 5.0,
];

/**
 * Critical values of Dixon's Q (r10) for 3 to 10 results, two-sided, 95 %. Rorabacher, Anal. Chem.
 * 63 (1991) 139; checked with a simulation of a million samples for each size on 2026-12-30.
 */
const DIXON = [0.97, 0.829, 0.71, 0.625, 0.568, 0.526, 0.493, 0.466];

export const MOST_RESULTS = 100;

/** Gives the critical range for a number of results, or undefined beyond the table. */
export const criticalRange = (
  count: number,
  repeatability: number,
): number | undefined => {
  const factor = RANGE_FACTORS[count - 2];
  return factor && factor * repeatability;
};

/** Critical value of Grubbs' two-sided test at 95 %, by the formula in NIST's handbook, 1.3.5.17.1. */
export const grubbsLimit = (
  count: number,
  tail = 0.05 / (2 * count),
): number => {
  const t = tValue(tail, count - 2) ** 2;
  return ((count - 1) / Math.sqrt(count)) * Math.sqrt(t / (count - 2 + t));
};

export type OutlierTest = {
  /** The result furthest out. */
  suspect: number;
  score: number;
  limit: number;
  isOutlier: boolean;
};

/** Tests the result furthest from the mean with Grubbs' test. */
export const grubbs = (values: readonly number[]): OutlierTest | undefined => {
  const spread = spreadOf(values);
  if (!spread?.deviation || values.length < 3) return undefined;
  const { mean, deviation } = spread;
  const suspect = values.reduce((far, value) =>
    Math.abs(value - mean) > Math.abs(far - mean) ? value : far,
  );
  const score = Math.abs(suspect - mean) / deviation;
  const limit = grubbsLimit(values.length);
  return { suspect, score, limit, isOutlier: score > limit };
};

/** Tests the result with the widest gap to its neighbour with Dixon's Q test. */
export const dixon = (values: readonly number[]): OutlierTest | undefined => {
  const limit = DIXON[values.length - 3];
  const sorted = [...values].sort((a, b) => a - b);
  const last = sorted.length - 1;
  const range = sorted[last] - sorted[0];
  if (!limit || !range) return undefined;
  const [low, high] = [sorted[1] - sorted[0], sorted[last] - sorted[last - 1]];
  const score = Math.max(low, high) / range;
  return {
    suspect: high >= low ? sorted[last] : sorted[0],
    score,
    limit,
    isOutlier: score > limit,
  };
};

/** Finds the middle result. */
export const medianOf = (values: readonly number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[half]
    : (sorted[half - 1] + sorted[half]) / 2;
};

/** Half the width of the 95 % confidence interval of the mean. */
export const confidenceOf = (deviation: number, count: number): number =>
  (tValue(0.025, count - 1) * deviation) / Math.sqrt(count);
