/** Volumes, in litres. */
export const VOLUME_UNITS = [
  { value: "mL", label: "mL", size: 1e-3 },
  { value: "L", label: "L", size: 1 },
  { value: "uL", label: "µL", size: 1e-6 },
] as const;

export type VolumeUnit = (typeof VOLUME_UNITS)[number]["value"];

/** Molar strengths, in mol/L. */
export const MOLAR_UNITS = [
  { value: "M", label: "M", size: 1 },
  { value: "mM", label: "mM", size: 1e-3 },
  { value: "uM", label: "µM", size: 1e-6 },
  { value: "nM", label: "nM", size: 1e-9 },
] as const;

export type MolarUnit = (typeof MOLAR_UNITS)[number]["value"];

/** Masses, in grams. */
export const MASS_UNITS = [
  { value: "g", label: "g", size: 1 },
  { value: "mg", label: "mg", size: 1e-3 },
  { value: "kg", label: "kg", size: 1e3 },
] as const;

export type MassUnit = (typeof MASS_UNITS)[number]["value"];

/** Finds the size of a unit in its list. */
export const sizeOf = <U extends string>(
  units: readonly { value: U; size: number }[],
  unit: U,
): number => units.find(({ value }) => value === unit)?.size ?? 1;
