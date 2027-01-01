/**
 * Scores of ISO 13528, as given in NIST's Dataplot reference (z, z′, zeta and En pages), read on
 * 2026-12-30. Scores above 2 ask for a look, scores above 3 for action; En is judged at 1.
 */
export type Verdict = "good" | "warning" | "action";

/** z score: distance from the assigned value in standard deviations of the scheme. */
export const zScore = (result: number, assigned: number, sigma: number) =>
  (result - assigned) / sigma;

/** z′ score: like z, but counts the uncertainty of the assigned value. */
export const zPrime = (
  result: number,
  assigned: number,
  sigma: number,
  uncertainty: number,
) => (result - assigned) / Math.hypot(sigma, uncertainty);

/** Zeta score with standard uncertainties, or En number with expanded ones. */
export const uncertaintyScore = (
  result: number,
  assigned: number,
  own: number,
  reference: number,
) => (result - assigned) / Math.hypot(own, reference);

/** Returns the size of a score without rounding dust, so that 0.1 ÷ 0.05 is exactly 2. */
const sizeOf = (score: number): number => Math.abs(Number(score.toFixed(9)));

/** Judges a z, z′ or zeta score. */
export const judge = (score: number): Verdict =>
  sizeOf(score) <= 2 ? "good" : sizeOf(score) < 3 ? "warning" : "action";

/** Judges an En number. */
export const judgeEn = (score: number): Verdict =>
  sizeOf(score) <= 1 ? "good" : "action";

/** Tells whether the uncertainty of the assigned value is too large to leave out: above 0.3 σ. */
export const isUncertaintyLarge = (sigma: number, uncertainty: number) =>
  uncertainty > 0.3 * sigma;

/** Units with their size as a mass fraction. */
export const FRACTIONS = [
  { value: "percent", label: "%", size: 1e-2 },
  { value: "ppm", label: "mg/kg (ppm)", size: 1e-6 },
  { value: "ppb", label: "µg/kg (ppb)", size: 1e-9 },
] as const;

/**
 * Expected spread between laboratories for a mass fraction: Horwitz between 120 ppb and 13.8 %, and
 * Thompson's lines beyond. Analyst 125 (2000) 385 and AMC Technical Brief 17, read on 2026-12-30.
 */
export const horwitz = (fraction: number): number =>
  fraction < 1.2e-7
    ? 0.22 * fraction
    : fraction > 0.138
      ? 0.01 * Math.sqrt(fraction)
      : 0.02 * fraction ** 0.8495;
