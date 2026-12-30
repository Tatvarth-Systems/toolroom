export const STRENGTH_UNITS = [
  { value: "M", label: "M", family: "molar", size: 1 },
  { value: "mM", label: "mM", family: "molar", size: 1e-3 },
  { value: "uM", label: "µM", family: "molar", size: 1e-6 },
  { value: "nM", label: "nM", family: "molar", size: 1e-9 },
  { value: "N", label: "N", family: "normal", size: 1 },
  { value: "percent", label: "%", family: "percent", size: 1 },
  { value: "g/L", label: "g/L", family: "mass", size: 1 },
  { value: "mg/mL", label: "mg/mL", family: "mass", size: 1 },
  { value: "mg/L", label: "mg/L (ppm)", family: "mass", size: 1e-3 },
  { value: "ug/mL", label: "µg/mL", family: "mass", size: 1e-3 },
  { value: "ug/L", label: "µg/L (ppb)", family: "mass", size: 1e-6 },
  { value: "x", label: "×", family: "times", size: 1 },
] as const;

export type StrengthUnit = (typeof STRENGTH_UNITS)[number]["value"];

/** Finds a unit of strength. */
export const strengthUnit = (unit: StrengthUnit) =>
  STRENGTH_UNITS.find(({ value }) => value === unit) ?? STRENGTH_UNITS[0];

/** Tells whether two units measure strength in the same way, so that they can be compared. */
export const isComparable = (a: StrengthUnit, b: StrengthUnit): boolean =>
  strengthUnit(a).family === strengthUnit(b).family;

/** Works out the volume of stock for a final volume: C1 × V1 = C2 × V2. Undefined when the target is stronger than the stock. */
export const stockVolume = (
  stock: number,
  target: number,
  volume: number,
): number | undefined =>
  target > stock * (1 + 1e-12) ? undefined : (target * volume) / stock;

export type Tube = {
  /** 1 for the first diluted tube. */
  step: number;
  strength: number;
  /** How many times weaker than the stock. */
  factor: number;
};

export type Series = {
  /** Volume carried over from tube to tube. */
  transfer: number;
  /** Volume of diluent in each tube before the transfer. */
  diluent: number;
  tubes: Tube[];
};

/**
 * Plans a series in which every tube is weaker by the same factor. `keep` is the volume that has to
 * be left in each tube after the next transfer.
 */
export const planSeries = (
  start: number,
  factor: number,
  steps: number,
  keep: number,
): Series => {
  const transfer = keep / (factor - 1);
  return {
    transfer,
    diluent: keep,
    tubes: Array.from({ length: steps }, (_, index) => ({
      step: index + 1,
      strength: start / factor ** (index + 1),
      factor: factor ** (index + 1),
    })),
  };
};
