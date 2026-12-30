/** Molar mass of KOH as the methods round it: IS 548 Part 1, ASTM D974 and AOCS Cd 3d-63. */
export const KOH = 56.1;

/** Caustic soda that does the work of one mole of KOH, in g. */
const NAOH = 40;

/**
 * Fatty acids that free fatty acid is given as, with a tenth of their molar mass: IS 548 (Part 1)
 * 7.3.1, and AOCS Ca 5a-40 for the first three. Read on 2026-12-30.
 */
export const FATTY_ACIDS = [
  { value: "oleic", label: "Oleic acid (most oils)", factor: 28.2 },
  { value: "palmitic", label: "Palmitic acid (palm oil)", factor: 25.6 },
  { value: "lauric", label: "Lauric acid (coconut, palm kernel)", factor: 20 },
  { value: "ricinoleic", label: "Ricinoleic acid (castor)", factor: 29.8 },
] as const;

export type FattyAcidId = (typeof FATTY_ACIDS)[number]["value"];

/** Works out the acid value in mg KOH/g from the mL used, less the blank. */
export const acidValue = (
  millilitres: number,
  normality: number,
  grams: number,
): number => (millilitres * normality * KOH) / grams;

/** Turns an acid value into percent of free fatty acid. */
export const toFreeFattyAcid = (value: number, factor: number): number =>
  (value * factor) / KOH;

/** Turns percent of free fatty acid into an acid value. */
export const toAcidValue = (percent: number, factor: number): number =>
  (percent * KOH) / factor;

/** Works out the pure caustic soda, in kg, that neutralises the acid in a tonne. */
export const causticPerTonne = (value: number): number => (value * NAOH) / KOH;
