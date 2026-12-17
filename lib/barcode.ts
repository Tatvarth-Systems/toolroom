/**
 * Linear barcodes: Code 128 for any text, and EAN-13 and UPC-A for the numbers GS1 gives to products.
 * Everything is measured in modules, the width of the thinnest bar.
 */

export type BarcodeFormat = "code128" | "ean13" | "upca";

export type Bar = {
  x: number;
  width: number;
  /** One of the longer bars that frame the digits of an EAN or UPC code. */
  guard: boolean;
};

export type Barcode = {
  format: BarcodeFormat;
  /** What a scanner reads, with the check digit of an EAN or UPC number. */
  text: string;
  bars: readonly Bar[];
  /** Full width, with the blank margins scanners need on both sides. */
  modules: number;
  /** The printed digits or letters and where each group is centred. */
  labels: readonly { text: string; x: number }[];
};

export type BarcodeResult =
  | { barcode: Barcode; problem?: undefined }
  | { barcode?: undefined; problem: string };

/** Longest text worth printing as one Code 128 barcode; beyond it the bars are too thin for any label. */
export const MAX_CODE128 = 48;

/** Widths of the bars and gaps of every Code 128 symbol, by value; the last is the stop. */
const CODE128 =
  "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112".split(
    " ",
  );
const START = { B: 104, C: 105 } as const;
const SWITCH_TO = { B: 100, C: 99 } as const;
const STOP = 106;
const CODE128_MARGIN = 10;

/** Set B holds letters and digits one at a time; set C packs two digits into each symbol. */
type CodeSet = "B" | "C";

/** Chooses the sets that give the shortest barcode and returns its symbol values, without check and stop. */
const code128Values = (text: string): number[] => {
  type Plan = { length: number; values: () => number[] };
  const end: Plan = { length: 0, values: () => [] };
  // plans[set][i] is the shortest way to write everything from character i, already in that set.
  const plans: Record<CodeSet, Plan[]> = { B: [], C: [] };
  plans.B[text.length] = end;
  plans.C[text.length] = end;
  for (let index = text.length - 1; index >= 0; index--) {
    const afterOne = plans.B[index + 1];
    const one: Plan = {
      length: afterOne.length + 1,
      values: () => [text.charCodeAt(index) - 32, ...afterOne.values()],
    };
    const pair = /^\d\d/.exec(text.slice(index, index + 2))?.[0];
    const afterPair = plans.C[index + 2];
    const two: Plan | undefined = pair
      ? {
          length: afterPair.length + 1,
          values: () => [Number(pair), ...afterPair.values()],
        }
      : undefined;
    plans.B[index] =
      two && two.length + 1 < one.length
        ? {
            length: two.length + 1,
            values: () => [SWITCH_TO.C, ...two.values()],
          }
        : one;
    plans.C[index] =
      two && two.length <= one.length + 1
        ? two
        : {
            length: one.length + 1,
            values: () => [SWITCH_TO.B, ...one.values()],
          };
  }
  const set: CodeSet = plans.C[0].length < plans.B[0].length ? "C" : "B";
  return [START[set], ...plans[set][0].values()];
};

/** Adds the check symbol: the start value plus each value times its position, modulo 103. */
const withCheck = (values: readonly number[]): number[] => [
  ...values,
  values.reduce((sum, value, index) => sum + value * (index || 1), 0) % 103,
];

/** Turns alternating bar and gap widths into bars, starting at `x`. */
const barsFrom = (widths: string, x: number, guard = false): Bar[] => {
  const bars: Bar[] = [];
  let at = x;
  [...widths].forEach((digit, index) => {
    const width = Number(digit);
    if (index % 2 === 0) bars.push({ x: at, width, guard });
    at += width;
  });
  return bars;
};

/** Encodes letters, digits and common symbols as Code 128. */
const encodeCode128 = (text: string): BarcodeResult => {
  const unknown = [...text].find((character) => !/^[ -~]$/.test(character));
  if (unknown)
    return {
      problem: `Code 128 can't hold “${unknown}”. Use English letters, digits and common symbols`,
    };
  if (text.length > MAX_CODE128)
    return {
      problem: `This has ${text.length} characters. Keep it to ${MAX_CODE128}, or the bars get too thin to scan`,
    };
  const widths = [...withCheck(code128Values(text)), STOP]
    .map((value) => CODE128[value])
    .join("");
  const inner = [...widths].reduce((sum, digit) => sum + Number(digit), 0);
  const modules = inner + CODE128_MARGIN * 2;
  return {
    barcode: {
      format: "code128",
      text,
      bars: barsFrom(widths, CODE128_MARGIN),
      modules,
      labels: [{ text, x: modules / 2 }],
    },
  };
};

/** Gap and bar widths of each digit in the left half with odd parity; the other patterns come from these. */
const EAN_DIGITS = [
  "3211",
  "2221",
  "2122",
  "1411",
  "1132",
  "1231",
  "1114",
  "1312",
  "1213",
  "3112",
];
/** Which left-half digits are mirrored; this is how the thirteenth digit is stored. */
const EAN_PARITY = [
  "LLLLLL",
  "LLGLGG",
  "LLGGLG",
  "LLGGGL",
  "LGLLGG",
  "LGGLLG",
  "LGGGLL",
  "LGLGLG",
  "LGLGGL",
  "LGGLGL",
];
const EAN_MARGIN = { ean13: [11, 7], upca: [9, 9] } as const;
const DIGIT_WIDTH = 7;

/** Works out the last digit of an EAN or UPC number from the digits before it. */
export const gtinCheckDigit = (digits: string): number => {
  const sum = [...digits]
    .reverse()
    .reduce(
      (total, digit, index) =>
        total + Number(digit) * (index % 2 === 0 ? 3 : 1),
      0,
    );
  return (10 - (sum % 10)) % 10;
};

/** Encodes an EAN-13 or UPC-A number, adding the check digit if it was left off and checking it if not. */
const encodeGtin = (text: string, format: "ean13" | "upca"): BarcodeResult => {
  const digits = text.replace(/[\s-]/g, "");
  const full = format === "ean13" ? 13 : 12;
  const name = format === "ean13" ? "An EAN-13" : "A UPC-A";
  if (/\D/.test(digits))
    return { problem: `${name} number has only digits in it` };
  if (digits.length !== full && digits.length !== full - 1)
    return {
      problem: `${name} number has ${full} digits, or ${full - 1} without the check digit. This has ${digits.length}`,
    };
  const body = digits.slice(0, full - 1);
  const check = gtinCheckDigit(body);
  if (digits.length === full && Number(digits.at(-1)) !== check)
    return {
      problem: `The last digit should be ${check}, not ${digits.at(-1)}, so one of the digits is mistyped`,
    };

  const number = `${body}${check}`;
  // A UPC-A code is an EAN-13 whose first digit is 0.
  const thirteen = number.padStart(13, "0");
  const parity = EAN_PARITY[Number(thirteen[0])];
  const [left, right] = EAN_MARGIN[format];
  const bars: Bar[] = [...barsFrom("111", left, true)];
  let x = left + 3;
  [...thirteen.slice(1)].forEach((digit, index) => {
    if (index === 6) {
      // The middle guard starts with a gap.
      bars.push(...barsFrom("111", x + 1, true));
      x += 5;
    }
    const widths = EAN_DIGITS[Number(digit)];
    // The first and last digits of a UPC-A code run down like the guards.
    const guard = format === "upca" && (index === 0 || index === 11);
    if (index < 6) {
      const pattern =
        parity[index] === "L" ? widths : [...widths].reverse().join("");
      bars.push(...barsFrom(pattern.slice(1), x + Number(pattern[0]), guard));
    } else {
      bars.push(...barsFrom(widths, x, guard));
    }
    x += DIGIT_WIDTH;
  });
  bars.push(...barsFrom("111", x, true));

  /** Centres a digit of the left or right half under its own bars. */
  const under = (index: number): number =>
    left + 3 + (index + 0.5) * DIGIT_WIDTH + (index >= 6 ? 5 : 0);
  const labels =
    format === "ean13"
      ? [
          { text: thirteen[0], x: left - 5 },
          ...[...thirteen.slice(1)].map((digit, index) => ({
            text: digit,
            x: under(index),
          })),
        ]
      : [...number].map((digit, index) => ({
          text: digit,
          x:
            index === 0
              ? left - 5
              : index === 11
                ? left + 95 + 5
                : under(index),
        }));
  return {
    barcode: {
      format,
      text: number,
      bars,
      modules: left + 95 + right,
      labels,
    },
  };
};

/** Encodes text in the chosen format, or says what stops it. */
export const encodeBarcode = (
  text: string,
  format: BarcodeFormat,
): BarcodeResult => {
  const trimmed = text.trim();
  if (!trimmed) return { problem: "There is no code" };
  return format === "code128"
    ? encodeCode128(trimmed)
    : encodeGtin(trimmed, format);
};
