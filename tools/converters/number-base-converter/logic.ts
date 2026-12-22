import { failure, success, type Result } from "@/tools/developer/_kit/result";

export type Width = 8 | 16 | 32 | 64;

export const WIDTHS: readonly Width[] = [8, 16, 32, 64];

const ZERO = BigInt(0);
const ONE = BigInt(1);
const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";
const PREFIXES: Record<string, number> = { "0x": 16, "0b": 2, "0o": 8 };
const MAX_DIGITS = 2000;

/** Lists the digits a base uses, e.g. "0–7" or "0–9 and A–F". */
export const describeDigits = (base: number): string => {
  if (base === 2) return "0 and 1";
  if (base <= 10) return `0–${base - 1}`;
  return base === 11
    ? "0–9 and A"
    : `0–9 and A–${DIGITS[base - 1].toUpperCase()}`;
};

/** Reads a whole number in a base; a prefix such as 0x overrides the base. */
export const parseNumber = (
  input: string,
  base: number,
): Result<{ value: bigint; base: number }> => {
  const text = input.toLowerCase().replace(/[\s,_]/g, "");
  const negative = text.startsWith("-");
  let digits = text.replace(/^[+-]/, "");
  const prefixBase = PREFIXES[digits.slice(0, 2)];
  // In base 12 and up "0b1" is a real number, so there the prefix only counts when it can't be digits.
  const hasPrefix =
    prefixBase &&
    digits.length > 2 &&
    (prefixBase === base || DIGITS.indexOf(digits[1]) >= base);
  const used = hasPrefix ? prefixBase : base;
  if (hasPrefix) digits = digits.slice(2);
  if (!digits) return failure("Enter a number.");
  if (digits.includes("."))
    return failure("Only whole numbers can be converted.");
  if (digits.length > MAX_DIGITS)
    return failure(`Numbers can have up to ${MAX_DIGITS} digits.`);
  const big = BigInt(used);
  let value = ZERO;
  for (const char of digits) {
    const digit = DIGITS.indexOf(char);
    if (digit < 0 || digit >= used)
      return failure(
        `"${char.toUpperCase()}" isn't a base ${used} digit. Base ${used} uses ${describeDigits(used)}.`,
      );
    value = value * big + BigInt(digit);
  }
  return success({ value: negative ? -value : value, base: used });
};

/** Puts a space between groups of digits, counted from the right. */
const groupDigits = (digits: string, size: number, separator = " "): string =>
  digits.replace(new RegExp(`\\B(?=(.{${size}})+$)`, "g"), separator);

/** Writes a number in a base, optionally split into readable groups. */
export const formatNumber = (
  value: bigint,
  base: number,
  grouped: boolean,
): string => {
  const negative = value < ZERO;
  const digits = (negative ? -value : value).toString(base).toUpperCase();
  const shown = !grouped
    ? digits
    : base === 10
      ? groupDigits(digits, 3, ",")
      : groupDigits(digits, base === 8 ? 3 : 4);
  return `${negative ? "-" : ""}${shown}`;
};

/** Returns whether a number fits in a width, as a signed or an unsigned integer. */
export const fitsWidth = (value: bigint, width: Width): boolean =>
  value >= -(ONE << BigInt(width - 1)) && value < ONE << BigInt(width);

/** Returns the smallest width that holds a number, or the largest when none does. */
export const smallestWidth = (value: bigint): Width =>
  WIDTHS.find((width) => fitsWidth(value, width)) ?? 64;

/** Returns the bits that store a number, highest first; negatives use two's complement. */
export const toBits = (value: bigint, width: Width): string =>
  BigInt.asUintN(width, value).toString(2).padStart(width, "0");

/** Reads stored bits as an unsigned and as a signed integer. */
export const readBits = (
  bits: string,
): { unsigned: bigint; signed: bigint } => {
  const unsigned = BigInt(`0b${bits}`);
  return { unsigned, signed: BigInt.asIntN(bits.length, unsigned) };
};

/** Flips one bit, counted from the left. */
export const flipBit = (bits: string, index: number): string =>
  bits.slice(0, index) +
  (bits[index] === "1" ? "0" : "1") +
  bits.slice(index + 1);
