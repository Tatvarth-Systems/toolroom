export type Unit = {
  id: string;
  name: string;
  plural: string;
  symbol: string;
  /** Other ways people type the unit, in small letters, e.g. "feet" or "'". */
  aliases?: readonly string[];
  /** Short forms that only count with exactly these capitals, e.g. "Mb" for megabits next to "MB". */
  exactAliases?: readonly string[];
  /** How many base units one of this unit is. */
  factor: number;
  /** What to add before multiplying, for scales that don't start at zero, e.g. 273.15 for Celsius. */
  offset?: number;
  /** True when a bigger number means less, such as L/100 km: the base amount is `factor` divided by it. */
  inverse?: boolean;
  /** Heading the unit is listed under, e.g. "Metric". */
  system: string;
  /** Unit meant by a bare number that follows this one, so 5'8 reads as 5 feet 8 inches. */
  next?: string;
};

export type Measure = {
  /** The amount in `unit`. */
  value: number;
  unit: Unit;
  /** True when the visitor typed the unit, so it wins over the From menu. */
  typed: boolean;
};

export type MeasureResult = { measure?: Measure; error?: string };

/** Turns an amount into the base unit. */
export const toBase = (value: number, unit: Unit): number =>
  unit.inverse
    ? unit.factor / value
    : (value + (unit.offset ?? 0)) * unit.factor;

/** Turns an amount of the base unit into another unit. */
export const fromBase = (base: number, unit: Unit): number => {
  if (unit.inverse) return unit.factor / base;
  if (!unit.offset) return base / unit.factor;
  const value = base / unit.factor - unit.offset;
  // Taking away 273.15 can leave a speck such as 5.7e-14 where the answer is 0.
  return Math.abs(value) < Math.abs(unit.offset) * 1e-12 ? 0 : value;
};

/** Converts an amount between two units of the same kind. */
export const convert = (value: number, from: Unit, to: Unit): number =>
  from.id === to.id ? value : fromBase(toBase(value, from), to);

/** Finds a unit by id; throws on a typo so tests catch it. */
export const unitById = (units: readonly Unit[], id: string): Unit => {
  const unit = units.find((candidate) => candidate.id === id);
  if (!unit) throw new Error(`Unknown unit "${id}"`);
  return unit;
};

/** Puts a unit's name mid-sentence: "Square feet" becomes "square feet", while "US gallons" and "BTU" stay. */
export const midSentence = (name: string): string =>
  name.replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase());

const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const AUTO_DIGITS = 7;

/** Writes a very small or large number as 1.5 × 10⁻⁹. */
const scientific = (value: number): string => {
  const [mantissa, exponent] = value.toExponential(6).split("e");
  const power = exponent
    .replace("+", "")
    .replace("-", "⁻")
    .replace(/\d/g, (digit) => SUPERSCRIPTS[Number(digit)]);
  return `${Number(mantissa)} × 10${power}`;
};

/**
 * Formats a converted amount. "auto" keeps seven significant digits and every whole-number digit;
 * a number sets the most decimals to show.
 */
export const formatQuantity = (
  value: number,
  decimals: number | "auto" = "auto",
  locale = "en-US",
): string => {
  const size = Math.abs(value);
  if (size !== 0 && (size >= 1e15 || size < 1e-6)) return scientific(value);
  // Sums such as 32 − 32 can leave a stray 1e-15, or a minus sign on zero.
  const options: Intl.NumberFormatOptions =
    decimals !== "auto"
      ? { maximumFractionDigits: decimals }
      : size >= 10 ** AUTO_DIGITS
        ? { maximumFractionDigits: 0 }
        : { maximumSignificantDigits: AUTO_DIGITS };
  const text = new Intl.NumberFormat(locale, options).format(value);
  return text === "-0" ? "0" : text;
};

/** Writes an amount with its unit's symbol, e.g. "172.72 cm". */
export const withUnit = (
  value: number,
  unit: Unit,
  decimals: number | "auto" = "auto",
  locale?: string,
): string => `${formatQuantity(value, decimals, locale)} ${unit.symbol}`;

/** Reads "2,500", "1.5", "3/8" or "1 1/2"; undefined when it isn't a number. */
export const readPlainNumber = (text: string): number | undefined => {
  const cleaned = text.trim().replace(/,/g, "").replace("−", "-");
  const fraction = /^(-?)(?:(\d+)\s+)?(\d+)\/(\d+)$/.exec(cleaned);
  if (fraction) {
    const [, sign, whole, top, bottom] = fraction;
    if (Number(bottom) === 0) return undefined;
    const size = Number(whole ?? 0) + Number(top) / Number(bottom);
    return sign ? -size : size;
  }
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(cleaned)) return undefined;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : undefined;
};

/** Evens out how a unit is written: small letters, a space for a hyphen, and the micro sign for a Greek mu. */
const plainName = (name: string): string =>
  name
    .toLowerCase()
    .replace(/([a-z])-(?=[a-z])/g, "$1 ")
    .replace(/μ/g, "µ");

/** Finds the unit someone typed, by symbol, name or alias. */
const findTyped = (units: readonly Unit[], text: string): Unit | undefined => {
  const exact =
    units.find((unit) => unit.symbol === text) ??
    units.find((unit) => unit.exactAliases?.includes(text));
  if (exact) return exact;
  // mW is a thousandth and MW a million, so never read one as the other.
  if (/^m[A-Z]/.test(text)) return undefined;
  const key = plainName(text).replace(/\.$/, "");
  return units.find((unit) =>
    [unit.symbol, unit.name, unit.plural, ...(unit.aliases ?? [])].some(
      (name) => plainName(name) === key,
    ),
  );
};

/**
 * Reads what was typed into the amount box: a plain number in the chosen unit, or numbers with
 * their own units such as 5 ft 8 in, which are added up. Blank gives neither a measure nor an error.
 */
export const readMeasure = (
  text: string,
  units: readonly Unit[],
  chosen: Unit,
): MeasureResult => {
  // "ft2" means ft² on pages with square or cubic units; elsewhere 5ft2 is 5 feet 2 inches.
  const hasPowers = units.some((unit) => /[²³]/.test(unit.symbol));
  const spaced = text.trim().replace(/([a-z])-(?=[a-z])/gi, "$1 ");
  const trimmed = hasPowers
    ? spaced.replace(
        /([a-z])\^?([23])(?![\d.])/gi,
        (_, letter: string, power: string) =>
          letter + (power === "2" ? "²" : "³"),
      )
    : spaced;
  if (!trimmed) return {};
  const plain = readPlainNumber(trimmed);
  if (plain !== undefined)
    return { measure: { value: plain, unit: chosen, typed: false } };

  const parts = [
    ...trimmed.matchAll(
      /([+\-−]?(?:\d+\s+\d+\/\d+|\d+\/\d+|\d[\d,]*\.?\d*|\.\d+))\s*([^\d+−-]*)/gu,
    ),
  ];
  if (parts.map((part) => part[0]).join("") !== trimmed || !parts.length)
    return { error: "Enter a number, such as 12 or 1.5" };

  let first: Unit | undefined;
  let previous: Unit | undefined;
  let total = 0;
  for (const [, amount, label] of parts) {
    const value = readPlainNumber(amount);
    if (value === undefined) return { error: `Can't read "${amount}"` };
    const name = label
      .trim()
      .replace(/(?:,|\band)$/, "")
      .trim();
    const unit: Unit | undefined = name
      ? findTyped(units, name)
      : units.find((candidate) => candidate.id === previous?.next);
    if (!unit)
      return {
        error: name
          ? `"${name}" isn't a unit on this page`
          : `Add a unit after ${amount}`,
      };
    if (
      previous &&
      (unit.offset || unit.inverse || unit.factor >= previous.factor)
    )
      return { error: "Put the larger unit first, such as 5 ft 8 in" };
    first ??= unit;
    previous = unit;
    total += toBase(value, unit);
  }
  return first
    ? { measure: { value: fromBase(total, first), unit: first, typed: true } }
    : { error: "Enter a number, such as 12 or 1.5" };
};

/** Splits an amount into whole large units and the rest in a smaller one, e.g. 5 ft 8 in. */
export const splitUnits = (
  base: number,
  large: Unit,
  small: Unit,
  decimals = 2,
): string => {
  const step = 10 ** decimals;
  // Rounding first stops 5 ft 11.999 in from showing as 5 ft 12 in.
  const inSmall = Math.round(fromBase(base, small) * step) / step;
  const perLarge = large.factor / small.factor;
  const whole = Math.floor(inSmall / perLarge + 1e-9);
  const rest = Math.max(0, inSmall - whole * perLarge);
  return `${withUnit(whole, large)} ${withUnit(rest, small, decimals)}`;
};

/** Builds the rows of a reference table for an article, so its figures always match the tool. */
export const conversionRows = (
  units: readonly Unit[],
  from: string,
  to: readonly string[],
  values: readonly number[],
  decimals: number | "auto" = "auto",
): string[][] => {
  const source = unitById(units, from);
  return values.map((value) => [
    withUnit(value, source),
    ...to.map((id) => {
      const target = unitById(units, id);
      return withUnit(convert(value, source, target), target, decimals);
    }),
  ]);
};
