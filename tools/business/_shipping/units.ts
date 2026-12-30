/** Length units with how many centimeters each one is. */
export const LENGTH_UNITS = [
  { value: "cm", label: "Centimeters", cm: 1 },
  { value: "mm", label: "Millimeters", cm: 0.1 },
  { value: "m", label: "Meters", cm: 100 },
  { value: "in", label: "Inches", cm: 2.54 },
  { value: "ft", label: "Feet", cm: 30.48 },
] as const;

export type LengthUnit = (typeof LENGTH_UNITS)[number]["value"];

export type WeightUnit = "kg" | "lb";

/** Kilograms in one pound, by definition. */
export const KG_PER_LB = 0.45359237;

/** Cubic feet in one cubic meter. */
export const CUBIC_FEET_PER_CBM = 1 / 0.3048 ** 3;

/** Turns a length into centimeters. */
export const toCm = (value: number, unit: LengthUnit): number =>
  value * LENGTH_UNITS.find((option) => option.value === unit)!.cm;

/** Turns a weight into kilograms. */
export const toKg = (value: number, unit: WeightUnit): number =>
  unit === "lb" ? value * KG_PER_LB : value;

/** Rounds up to a step, forgiving the tiny errors of binary fractions. */
export const roundUp = (value: number, step = 1): number =>
  Math.ceil(value / step - 1e-9) * step;

/** Rounds down to a whole number, forgiving the tiny errors of binary fractions. */
export const wholeFit = (space: number, size: number): number =>
  size > 0 ? Math.max(0, Math.floor(space / size + 1e-9)) : 0;
