/** Turns percent transmittance into absorbance. */
export const toAbsorbance = (percent: number): number =>
  -Math.log10(percent / 100);

/** Turns absorbance into percent transmittance. */
export const toTransmittance = (absorbance: number): number =>
  100 * 10 ** -absorbance;

/**
 * Two ways to state how strongly a substance absorbs: molar, in L/(mol·cm), or the absorbance of a
 * 1% solution (1 g in 100 mL) in a 1 cm cell, as pharmacopoeias do.
 */
export type Basis = "molar" | "percent";

/** Works out the concentration, in mol/L or in g/100 mL depending on the basis. */
export const concentrationFrom = (
  absorbance: number,
  absorptivity: number,
  path: number,
): number => absorbance / (absorptivity * path);

/** Works out how strongly a substance absorbs from a solution of known strength. */
export const absorptivityFrom = (
  absorbance: number,
  concentration: number,
  path: number,
): number => absorbance / (concentration * path);

/** Turns the absorbance of a 1% solution into a molar absorptivity. */
export const percentToMolar = (absorptivity: number, mass: number): number =>
  (absorptivity * mass) / 10;

export type ReadingAdvice = "high" | "low" | undefined;

/** Tells whether an absorbance is outside the range that most photometers measure well. */
export const adviseReading = (absorbance: number): ReadingAdvice =>
  absorbance > 2 ? "high" : absorbance < 0.05 ? "low" : undefined;
