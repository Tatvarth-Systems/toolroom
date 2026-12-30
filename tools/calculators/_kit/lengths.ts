import { parseAmount, readNumber, roundTo } from "@/lib/money";

export const LENGTH_UNITS = [
  { value: "ft", label: "Feet", metres: 0.3048 },
  { value: "in", label: "Inches", metres: 0.0254 },
  { value: "yd", label: "Yards", metres: 0.9144 },
  { value: "m", label: "Metres", metres: 1 },
  { value: "cm", label: "Centimetres", metres: 0.01 },
] as const;

export type LengthUnit = (typeof LENGTH_UNITS)[number]["value"];

/** Returns the length of a unit in metres. */
export const metresIn = (unit: LengthUnit): number =>
  LENGTH_UNITS.find(({ value }) => value === unit)?.metres ?? 1;

/** Tells whether a unit belongs to the foot and inch family. */
export const isImperial = (unit: LengthUnit): boolean =>
  unit === "ft" || unit === "in" || unit === "yd";

const FEET_INCHES =
  /^(\d+(?:\.\d+)?)\s*(?:'|′|’|ft\.?|feet|foot)\s*(?:(\d+(?:\.\d+)?)?(?:\s*(\d+)\/(\d+))?\s*(?:"|″|”|''|in\.?|inch(?:es)?)?)?$/i;

/** Reads feet with inches, such as 12' 6" or 12 ft 6 1/2 in, as feet; undefined for anything else. */
export const parseFeetInches = (text: string): number | undefined => {
  const match = FEET_INCHES.exec(text.trim());
  if (!match) return undefined;
  const [, feet, inches = "0", top = "0", bottom = "1"] = match;
  if (Number(bottom) === 0) return undefined;
  const all = Number(inches) + Number(top) / Number(bottom);
  return all < 12 ? Number(feet) + all / 12 : undefined;
};

/** Reads a typed length in metres. Feet can also be typed with inches, such as 12' 6". */
export const readLength = (
  text: string,
  unit: LengthUnit,
  maxMetres = 10_000,
): { value?: number; error?: string } => {
  const mixed = unit === "ft" ? parseFeetInches(text) : undefined;
  // The plain reader skips apostrophes, so 5' 13 would turn into 513.
  if (mixed === undefined && /['′’]/.test(text))
    return {
      error: unit === "ft" ? "Write it like 12' 6\"" : "Enter a number",
    };
  const { value, error } = readNumber(
    mixed === undefined ? text : String(mixed),
    { exclusiveMin: true, max: roundTo(maxMetres / metresIn(unit), 0) },
  );
  return value === undefined
    ? { error }
    : { value: value * metresIn(unit), error };
};

/** Rewrites a typed length in another unit; anything unreadable is left alone. */
export const convertLength = (
  text: string,
  from: LengthUnit,
  to: LengthUnit,
): string => {
  const value =
    (from === "ft" ? parseFeetInches(text) : undefined) ?? parseAmount(text);
  return value === undefined || from === to
    ? text
    : String(roundTo((value * metresIn(from)) / metresIn(to), 3));
};
