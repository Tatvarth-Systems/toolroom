import { toCsv } from "@/lib/csv";
import { numberLocale } from "@/lib/money";

import { tally } from "../_kit/extract";
import { findNumbers, type NumberStyle } from "../_kit/numbers";

export type NumberSort = "found" | "asc" | "desc";

export type NumberOptions = {
  style: NumberStyle;
  /** Leave out numbers stuck to a letter before them, as in A4, H2O or COVID19. */
  skipJoined: boolean;
  unique: boolean;
  /** Write plain values (125000) instead of the numbers as written (₹1,25,000). */
  plain: boolean;
  sort: NumberSort;
};

export const DEFAULT_NUMBER_OPTIONS: NumberOptions = {
  style: "dot",
  skipJoined: true,
  unique: false,
  plain: false,
  sort: "found",
};

export type ExtractedNumber = {
  value: number;
  text: string;
  line: number;
  count: number;
};

export type NumberStats = {
  count: number;
  sum: number;
  average: number;
  min: number;
  max: number;
};

export type NumberResult = { numbers: ExtractedNumber[]; stats?: NumberStats };

/** Counts the digits after the decimal point, to round sums without floating-point noise. */
const decimals = (value: number): number => {
  const [digits, exponent = "0"] = String(value).split("e");
  return Math.max(0, (digits.split(".")[1]?.length ?? 0) - Number(exponent));
};

/** Adds up the listed numbers and finds their average, smallest and largest. */
export const numberStats = (
  values: readonly number[],
): NumberStats | undefined => {
  if (!values.length) return undefined;
  // One at a time: Math.max(...values) fails on very long lists.
  let [places, min, max] = [0, Infinity, -Infinity];
  for (const value of values) {
    places = Math.max(places, decimals(value));
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  const sum = Number(
    values
      .reduce((total, value) => total + value, 0)
      .toFixed(Math.min(20, places)),
  );
  return {
    count: values.length,
    sum,
    average: sum / values.length,
    min,
    max,
  };
};

/** Finds every number in a text with its line, then removes repeats, sorts and totals them as asked. */
export const extractNumbers = (
  text: string,
  options: NumberOptions,
): NumberResult => {
  let line = 1;
  let scanned = 0;
  const found = findNumbers(text, options.style, options.skipJoined).map(
    (number) => {
      for (; scanned < number.index; scanned++)
        if (text[scanned] === "\n") line++;
      return {
        value: number.value,
        text: number.text,
        line,
        key: String(number.value),
      };
    },
  );

  const numbers: ExtractedNumber[] = tally(found, options.unique).map(
    ({ value, text: written, line: at, count }) => ({
      value,
      text: written,
      line: at,
      count,
    }),
  );
  if (options.sort === "asc") numbers.sort((a, b) => a.value - b.value);
  else if (options.sort === "desc") numbers.sort((a, b) => b.value - a.value);

  return { numbers, stats: numberStats(numbers.map((number) => number.value)) };
};

/** Writes a total for people: every decimal a sum needs, and a few for an average. */
export const writeStat = (value: number, average = false): string =>
  value.toLocaleString(
    numberLocale(),
    average && Math.abs(value) >= 1
      ? { maximumFractionDigits: 4 }
      : average
        ? { maximumSignificantDigits: 4 }
        : { maximumFractionDigits: 10 },
  );

/** Writes a number for the result list: as found, or as a plain value. */
export const writeNumber = (number: ExtractedNumber, plain: boolean): string =>
  plain ? String(number.value) : number.text;

/** Writes the numbers as CSV with their written form and line. */
export const numbersCsv = (
  numbers: readonly ExtractedNumber[],
  unique: boolean,
): string =>
  toCsv([
    [
      "Number",
      "As written",
      unique ? "First on line" : "Line",
      ...(unique ? ["Times found"] : []),
    ],
    ...numbers.map((number) => [
      String(number.value),
      number.text,
      String(number.line),
      ...(unique ? [String(number.count)] : []),
    ]),
  ]);
