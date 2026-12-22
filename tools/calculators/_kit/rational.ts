// BigInt literals such as 1n need a newer build target than this project uses.
const ZERO = BigInt(0);
const ONE = BigInt(1);
const TEN = BigInt(10);
const MAX_DIGITS = 40;

/** An exact fraction in lowest terms; the bottom is always positive. */
export type Rational = { top: bigint; bottom: bigint };

/** Returns a number without its sign. */
export const absolute = (value: bigint): bigint =>
  value < ZERO ? -value : value;

/** Returns the highest common factor of two whole numbers. */
export const hcf = (a: bigint, b: bigint): bigint => {
  let [large, small] = [absolute(a), absolute(b)];
  while (small) [large, small] = [small, large % small];
  return large;
};

/** Returns the lowest common multiple of two whole numbers. */
export const lcm = (a: bigint, b: bigint): bigint =>
  a && b ? absolute(a * b) / hcf(a, b) : ZERO;

/** Builds a fraction in lowest terms; the bottom must not be zero. */
export const rational = (top: bigint, bottom: bigint = ONE): Rational => {
  const shared = hcf(top, bottom) || ONE;
  const sign = bottom < ZERO ? -ONE : ONE;
  return { top: (sign * top) / shared, bottom: (sign * bottom) / shared };
};

/** Adds two fractions. */
export const add = (a: Rational, b: Rational): Rational =>
  rational(a.top * b.bottom + b.top * a.bottom, a.bottom * b.bottom);

/** Takes the second fraction from the first. */
export const subtract = (a: Rational, b: Rational): Rational =>
  rational(a.top * b.bottom - b.top * a.bottom, a.bottom * b.bottom);

/** Multiplies two fractions. */
export const multiply = (a: Rational, b: Rational): Rational =>
  rational(a.top * b.top, a.bottom * b.bottom);

/** Divides two fractions; the second must not be zero. */
export const divide = (a: Rational, b: Rational): Rational =>
  rational(a.top * b.bottom, a.bottom * b.top);

export type RationalResult = {
  value?: Rational;
  /** Top and bottom as typed, before reducing: 6/8 stays 6 and 8. */
  raw?: Rational;
  error?: string;
};

/** Reads 3/4, 1 1/2, 0.75 or -5 exactly. Blank gives neither a value nor an error. */
export const parseRational = (text: string): RationalResult => {
  const cleaned = text.trim().replace(/,/g, "").replace(/[−–]/g, "-");
  if (!cleaned) return {};
  if (cleaned.replace(/\D/g, "").length > MAX_DIGITS)
    return { error: `Use ${MAX_DIGITS} digits or fewer` };
  const fraction = /^(-?)\s*(?:(\d+)\s+)?(\d+)\s*[/⁄]\s*(\d+)$/.exec(cleaned);
  if (fraction) {
    const [, sign, whole, top, bottom] = fraction;
    if (!BigInt(bottom)) return { error: "The bottom number can't be 0" };
    const size = BigInt(whole ?? 0) * BigInt(bottom) + BigInt(top);
    const raw = { top: sign ? -size : size, bottom: BigInt(bottom) };
    return { value: rational(raw.top, raw.bottom), raw };
  }
  const decimal = /^([+-]?)(\d*)\.?(\d*)$/.exec(cleaned);
  if (!decimal || !(decimal[2] || decimal[3]))
    return { error: "Type a number such as 3/4, 1 1/2 or 0.75" };
  const [, sign, whole, places] = decimal;
  const size = BigInt(whole + places);
  const raw = {
    top: sign === "-" ? -size : size,
    bottom: TEN ** BigInt(places.length),
  };
  return { value: rational(raw.top, raw.bottom), raw };
};

/** Turns a fraction into an ordinary number, for display. */
export const toNumber = ({ top, bottom }: Rational): number =>
  Number(top) / Number(bottom);

/** Writes a fraction as 3/2, or as a whole number when the bottom is 1. */
export const asFraction = ({ top, bottom }: Rational): string =>
  bottom === ONE ? String(top) : `${top}/${bottom}`;

/** Writes a fraction as a mixed number, such as 1 1/2. */
export const asMixed = ({ top, bottom }: Rational): string => {
  const size = absolute(top);
  const whole = size / bottom;
  const rest = size % bottom;
  if (!rest || !whole) return asFraction({ top, bottom });
  return `${top < ZERO ? "-" : ""}${whole} ${rest}/${bottom}`;
};

const MAX_PLACES = 24;

/** Writes a fraction as a decimal, with digits that repeat for ever in brackets: 1/6 is 0.1(6). */
export const asDecimal = ({ top, bottom }: Rational): string => {
  const size = absolute(top);
  let rest = size % bottom;
  const digits: string[] = [];
  const seen = new Map<bigint, number>();
  while (rest && !seen.has(rest) && digits.length < MAX_PLACES) {
    seen.set(rest, digits.length);
    digits.push(String((rest * TEN) / bottom));
    rest = (rest * TEN) % bottom;
  }
  const start = rest ? seen.get(rest) : undefined;
  const places =
    start !== undefined
      ? `${digits.slice(0, start).join("")}(${digits.slice(start).join("")})`
      : digits.join("") + (rest ? "…" : "");
  const sign = top < ZERO ? "-" : "";
  return `${sign}${size / bottom}${places && `.${places}`}`;
};
