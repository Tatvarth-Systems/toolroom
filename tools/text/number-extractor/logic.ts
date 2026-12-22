import { toCsv } from "@/lib/csv";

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
  const text = String(value);
  return text.includes("e") ? 0 : (text.split(".")[1]?.length ?? 0);
};

/** Adds up the listed numbers and finds their average, smallest and largest. */
export const numberStats = (
  values: readonly number[],
): NumberStats | undefined => {
  if (!values.length) return undefined;
  const places = Math.min(10, Math.max(...values.map(decimals)));
  const sum = Number(
    values.reduce((total, value) => total + value, 0).toFixed(places),
  );
  return {
    count: values.length,
    sum,
    average: sum / values.length,
    min: Math.min(...values),
    max: Math.max(...values),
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
