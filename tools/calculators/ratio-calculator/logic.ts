import type { WorkingStep } from "@/components/tool/working";
import { formatNumber, roundTo } from "@/lib/money";

import {
  asDecimal,
  asFraction,
  divide,
  hcf,
  lcm,
  multiply,
  parseRational,
  rational,
  type Rational,
} from "../_kit/rational";

const MAX_TERMS = 10;
const ZERO = BigInt(0);
const ONE = BigInt(1);

/** Reads a ratio such as 4:6, 1.5 : 2 : 3 or 2 to 3. */
export const parseRatio = (
  text: string,
): { terms?: Rational[]; error?: string } => {
  if (!text.trim()) return {};
  const parts = text.split(/\s*:\s*|\s+to\s+/i);
  if (parts.length < 2)
    return { error: "Put a colon between the numbers, such as 4:6" };
  if (parts.length > MAX_TERMS)
    return { error: `Use ${MAX_TERMS} numbers or fewer` };
  const terms: Rational[] = [];
  for (const part of parts) {
    const { value, error } = parseRational(part);
    if (!value) return { error: error ?? "A number is missing beside a colon" };
    if (value.top <= ZERO) return { error: "Each number must be more than 0" };
    terms.push(value);
  }
  return { terms };
};

/** Reduces a ratio to the smallest whole numbers, showing each step. */
export const simplifyRatio = (
  terms: readonly Rational[],
): { whole: bigint[]; steps: WorkingStep[] } => {
  const scale = terms.reduce((all, term) => lcm(all, term.bottom), ONE);
  const scaled = terms.map((term) => (term.top * scale) / term.bottom);
  const shared = scaled.reduce(hcf);
  const whole = scaled.map((term) => term / shared);
  return {
    whole,
    steps: [
      ...(scale > ONE
        ? [
            {
              label: `Multiply by ${scale} to clear fractions and decimals`,
              sum: terms.map(asFraction).join(" : "),
              result: scaled.join(" : "),
            },
          ]
        : []),
      ...(shared > ONE
        ? [
            {
              label: `Divide by ${shared}, the highest common factor`,
              sum: scaled.join(" : "),
              result: whole.join(" : "),
            },
          ]
        : []),
    ],
  };
};

/** Splits an amount in a ratio, returning each part and its percentage. */
export const shareAmount = (
  total: number,
  terms: readonly Rational[],
): { part: number; percent: number }[] => {
  const { whole } = simplifyRatio(terms);
  const all = whole.reduce((sum, term) => sum + term, ZERO);
  return whole.map((term) => {
    const share = Number(term) / Number(all);
    return { part: total * share, percent: share * 100 };
  });
};

export type ProportionKey = "a" | "b" | "c" | "d";

/** Finds the one missing number in a : b = c : d. */
export const solveProportion = (
  values: Readonly<Record<ProportionKey, Rational | undefined>>,
): {
  missing?: ProportionKey;
  value?: Rational;
  steps?: WorkingStep[];
  error?: string;
} => {
  const keys: readonly ProportionKey[] = ["a", "b", "c", "d"];
  const blanks = keys.filter((key) => !values[key]);
  if (blanks.length !== 1) return {};
  if (keys.some((key) => values[key] && !values[key].top))
    return { error: "Use numbers other than 0" };
  const missing = blanks[0];
  // a × d = b × c, so the missing number is the product of one pair over its partner.
  const [first, second, partner] = (
    {
      a: ["b", "c", "d"],
      b: ["a", "d", "c"],
      c: ["a", "d", "b"],
      d: ["b", "c", "a"],
    } as const
  )[missing].map((key) => values[key] ?? rational(ONE));
  const product = multiply(first, second);
  const value = divide(product, partner);
  return {
    missing,
    value,
    steps: [
      {
        label: "Multiply the two numbers beside the gap",
        sum: `${asFraction(first)} × ${asFraction(second)}`,
        result: asFraction(product),
      },
      {
        label: "Divide by the number opposite",
        sum: `${asFraction(product)} ÷ ${asFraction(partner)}`,
        result: showRational(value),
      },
    ],
  };
};

/** Writes an exact answer as a decimal when it ends, and otherwise as a fraction with a rounded decimal. */
export const showRational = (value: Rational): string => {
  const decimal = asDecimal(value);
  return /[(…]/.test(decimal)
    ? `${asFraction(value)} (about ${formatNumber(roundTo(Number(value.top) / Number(value.bottom), 4), 4)})`
    : decimal;
};
