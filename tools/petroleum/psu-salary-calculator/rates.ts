/**
 * Pay of executives and non-unionised supervisors in central PSUs on the 2017 scales.
 *
 * Scales, increment and perks: Department of Public Enterprises memorandum W-02/0028/2017-DPE(WC)-GL-XIII/17
 * of 3 August 2017. House rent: GL-XIV/17 of the next day. IDA: DPE's quarterly memoranda, the last one
 * of 27 October 2026. Read on 31 December 2026, when the rate for January 2027 was not out yet.
 */
export const IDA_NOW = 59.1;
export const IDA_BEFORE = 55.7;
export const IDA_SINCE = "1 October 2026";

/** IDA in percent from 1 January, 1 April, 1 July and 1 October of each year. */
export const IDA_HISTORY: readonly (readonly [number, readonly number[]])[] = [
  [2026, [53.4, 54.1, 55.7, 59.1]],
  [2025, [49.6, 48.7, 49.0, 51.8]],
  [2024, [43.7, 44.3, 44.8, 47.7]],
  [2023, [37.2, 37.7, 39.2, 43.8]],
  [2022, [29.4, 30.0, 32.5, 34.8]],
  [2021, [18.4, 18.4, 24.7, 27.2]],
];

/** Lowest and highest basic pay of each grade. */
export const SCALES = [
  { grade: "E0", from: 30_000, to: 120_000 },
  { grade: "E1", from: 40_000, to: 140_000 },
  { grade: "E2", from: 50_000, to: 160_000 },
  { grade: "E3", from: 60_000, to: 180_000 },
  { grade: "E4", from: 70_000, to: 200_000 },
  { grade: "E5", from: 80_000, to: 220_000 },
  { grade: "E6", from: 90_000, to: 240_000 },
  { grade: "E7", from: 100_000, to: 260_000 },
  { grade: "E8", from: 120_000, to: 280_000 },
  { grade: "E9", from: 150_000, to: 300_000 },
] as const;

export const INCREMENT = 3;
/** Perks and allowances may reach this share of basic pay. */
export const PERKS_LIMIT = 35;

export type City = "X" | "Y" | "Z" | "none";

/** House rent in percent of basic pay, by class of city, from each level of IDA. */
export const HOUSE_RENT = [
  { above: 50, X: 30, Y: 20, Z: 10 },
  { above: 25, X: 27, Y: 18, Z: 9 },
  { above: -Infinity, X: 24, Y: 16, Z: 8 },
] as const;
