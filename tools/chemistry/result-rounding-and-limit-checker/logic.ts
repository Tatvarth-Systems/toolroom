/** A decimal figure kept exactly: `units` divided by ten to the power of `places`. */
export type Decimal = { units: bigint; places: number };

/**
 * "up" raises an exact 5, as USP General Notices 7.20 does. "even" makes the last digit even, as in
 * IS 2 and ASTM E29. "none" compares the figure as it is, E29's absolute method. Read 2026-12-30.
 */
export type Rounding = "up" | "even" | "none";

const MOST_DIGITS = 30;
const [ZERO, ONE, TWO, TEN] = [0, 1, 2, 10].map(BigInt);

/** Reads a figure without losing a digit, also with a minus sign, grouping commas or a percent sign. */
export const readDecimal = (text: string): Decimal | undefined => {
  const bare = text.trim().replace("−", "-").replace(/\s*%$/, "");
  const [, sign, whole, part = ""] =
    /^([+-]?)(\d{1,3}(?:,\d{2,3})*,\d{3}|\d*)(?:\.(\d*))?$/.exec(bare) ?? [];
  const digits = `${whole?.replaceAll(",", "") ?? ""}${part}`;
  if (!digits || digits.length > MOST_DIGITS) return undefined;
  const units = BigInt(digits);
  return { units: sign === "-" ? -units : units, places: part.length };
};

/** Writes a figure with more decimal places without changing it. */
const widen = ({ units, places }: Decimal, to: number): bigint =>
  units * TEN ** BigInt(Math.max(0, to - places));

/** Compares two figures: below zero when the first is smaller. */
export const compare = (a: Decimal, b: Decimal): number => {
  const places = Math.max(a.places, b.places);
  const gap = widen(a, places) - widen(b, places);
  return gap < ZERO ? -1 : gap > ZERO ? 1 : 0;
};

/** Adds two figures, or takes the second away. */
export const add = (a: Decimal, b: Decimal, sign: 1 | -1 = 1): Decimal => {
  const places = Math.max(a.places, b.places);
  return {
    units: widen(a, places) + BigInt(sign) * widen(b, places),
    places,
  };
};

/** Multiplies two figures. */
export const multiply = (a: Decimal, b: Decimal): Decimal => ({
  units: a.units * b.units,
  places: a.places + b.places,
});

/** Rounds to a number of decimal places. */
export const roundDecimal = (
  value: Decimal,
  places: number,
  rounding: Rounding,
): Decimal => {
  if (rounding === "none") return value;
  if (value.places <= places) return { units: widen(value, places), places };
  const step = TEN ** BigInt(value.places - places);
  const size = value.units < ZERO ? -value.units : value.units;
  const [whole, rest] = [size / step, size % step];
  const isUp =
    rest * TWO > step ||
    (rest * TWO === step && (rounding === "up" || whole % TWO === ONE));
  const rounded = whole + (isUp ? ONE : ZERO);
  return { units: value.units < ZERO ? -rounded : rounded, places };
};

/** Writes a figure with all its decimal places. */
export const writeDecimal = ({ units, places }: Decimal): string => {
  const digits = String(units < ZERO ? -units : units).padStart(
    places + 1,
    "0",
  );
  const cut = digits.length - places;
  return `${units < ZERO ? "−" : ""}${digits.slice(0, cut)}${places ? `.${digits.slice(cut)}` : ""}`;
};

export type Outcome = "pass" | "conditional-pass" | "conditional-fail" | "fail";

/**
 * Compares a figure with its limits. With a guard band w, results within w of a limit are
 * "conditional", as in the non-binary statement of ILAC-G8:09/2019, section 4.2.3.
 */
export const decide = (
  value: Decimal,
  {
    lower,
    upper,
    guard,
  }: { lower?: Decimal; upper?: Decimal; guard?: Decimal },
): Outcome => {
  /** Tells whether the figure keeps to limits moved inwards (1) or outwards (−1) by the guard band. */
  const keeps = (inwards: 0 | 1 | -1): boolean => {
    const shift: Decimal =
      guard && inwards
        ? { units: guard.units * BigInt(inwards), places: guard.places }
        : { units: ZERO, places: 0 };
    return (
      (!lower || compare(value, add(lower, shift)) >= 0) &&
      (!upper || compare(value, add(upper, shift, -1)) <= 0)
    );
  };
  if (keeps(1)) return "pass";
  if (keeps(0)) return "conditional-pass";
  return guard && keeps(-1) ? "conditional-fail" : "fail";
};

/** Turns the four outcomes into two: with a guard band, only a clear pass counts. */
export const toBinary = (outcome: Outcome): Outcome =>
  outcome === "pass" ? "pass" : "fail";
