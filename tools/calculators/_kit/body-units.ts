import { roundTo } from "@/lib/money";

export const BODY_UNITS = [
  { value: "metric", label: "cm and kg" },
  { value: "imperial", label: "Feet and pounds" },
] as const;

export type BodyUnits = (typeof BODY_UNITS)[number]["value"];

export const CM_PER_INCH = 2.54;
export const KG_PER_POUND = 0.45359237;

/** Splits a height into whole feet and inches, to the nearest tenth of an inch. */
export const toFeetInches = (cm: number): { feet: number; inches: number } => {
  const total = roundTo(cm / CM_PER_INCH, 1);
  const feet = Math.floor(total / 12);
  return { feet, inches: roundTo(total - feet * 12, 1) };
};

/** Turns feet and inches into centimetres. */
export const fromFeetInches = (feet: number, inches: number): number =>
  (feet * 12 + inches) * CM_PER_INCH;
