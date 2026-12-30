import type { WorkingStep } from "@/components/tool/working";
import { numberLocale } from "@/lib/money";

import { parseNumberList } from "../_kit/number-list";
import { hcf, lcm } from "../_kit/rational";

export const MAX_NUMBER = 1e12;
const MAX_COUNT = 20;

/** A prime and how many times it divides a number. */
export type PrimePower = { prime: number; power: number };

/** Splits a whole number into primes by trial division, quick up to a trillion. */
export const primeFactors = (value: number): PrimePower[] => {
  const factors: PrimePower[] = [];
  let rest = value;
  for (let prime = 2; prime * prime <= rest; prime += prime === 2 ? 1 : 2) {
    let power = 0;
    while (rest % prime === 0) {
      rest /= prime;
      power += 1;
    }
    if (power) factors.push({ prime, power });
  }
  if (rest > 1) factors.push({ prime: rest, power: 1 });
  return factors;
};

const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** Writes prime factors as 2³ × 3; a number with none is 1. */
export const writeFactors = (factors: readonly PrimePower[]): string =>
  factors
    .map(
      ({ prime, power }) =>
        prime +
        (power > 1
          ? String(power).replace(/\d/g, (digit) => SUPERSCRIPTS[Number(digit)])
          : ""),
    )
    .join(" × ") || "1";

/** Reads the whole numbers to work on, or says what is wrong with them. */
export const readWholeNumbers = (
  text: string,
): { numbers?: number[]; error?: string } => {
  const { values, skipped } = parseNumberList(text);
  if (skipped.length) return { error: `"${skipped[0]}" isn't a number` };
  if (!values.length) return {};
  if (values.some((value) => !Number.isInteger(value) || value < 1))
    return { error: "Use whole numbers of 1 or more" };
  if (values.some((value) => value > MAX_NUMBER))
    return { error: "Use numbers up to 1,00,000 crore (1 trillion)" };
  if (values.length > MAX_COUNT)
    return { error: `Use ${MAX_COUNT} numbers or fewer` };
  return values.length > 1
    ? { numbers: values }
    : { error: "Enter at least two numbers" };
};

export type HcfLcm = {
  hcf: bigint;
  lcm: bigint;
  /** Each different number with its prime factors. */
  factors: { value: number; primes: PrimePower[] }[];
  steps: WorkingStep[];
};

/** Combines prime factors, keeping the lowest or highest power of each prime. */
const combine = (
  lists: readonly (readonly PrimePower[])[],
  keep: "lowest" | "highest",
): PrimePower[] => {
  const primes = [
    ...new Set(lists.flatMap((list) => list.map(({ prime }) => prime))),
  ];
  return primes
    .sort((a, b) => a - b)
    .map((prime) => {
      const powers = lists.map(
        (list) => list.find((item) => item.prime === prime)?.power ?? 0,
      );
      return {
        prime,
        power: (keep === "lowest" ? Math.min : Math.max)(...powers),
      };
    })
    .filter(({ power }) => power > 0);
};

/** Finds the HCF and LCM of a list, with the prime factor method written out. */
export const calculateHcfLcm = (numbers: readonly number[]): HcfLcm => {
  const whole = numbers.map(BigInt);
  const highest = whole.reduce(hcf);
  const lowest = whole.reduce(lcm);
  const factors = [...new Set(numbers)].map((value) => ({
    value,
    primes: primeFactors(value),
  }));
  const lists = factors.map(({ primes }) => primes);
  return {
    hcf: highest,
    lcm: lowest,
    factors,
    steps: [
      ...factors.map(({ value, primes }) => ({
        label: `Prime factors of ${value.toLocaleString(numberLocale())}`,
        sum: value.toLocaleString(numberLocale()),
        result: writeFactors(primes),
      })),
      {
        label: "HCF: primes shared by every number, lowest power of each",
        sum: writeFactors(combine(lists, "lowest")),
        result: highest.toLocaleString(numberLocale()),
      },
      {
        label: "LCM: every prime that appears, highest power of each",
        sum: writeFactors(combine(lists, "highest")),
        result: lowest.toLocaleString(numberLocale()),
      },
    ],
  };
};
