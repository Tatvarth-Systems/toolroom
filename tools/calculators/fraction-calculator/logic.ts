import type { WorkingStep } from "@/components/tool/working";

import {
  add,
  asFraction,
  asMixed,
  divide,
  hcf,
  lcm,
  multiply,
  rational,
  subtract,
  type Rational,
} from "../_kit/rational";

export const OPERATIONS = [
  { value: "add", label: "+", name: "plus" },
  { value: "subtract", label: "−", name: "minus" },
  { value: "multiply", label: "×", name: "times" },
  { value: "divide", label: "÷", name: "divided by" },
] as const;

export type Operation = (typeof OPERATIONS)[number]["value"];

const OPERATE = { add, subtract, multiply, divide } as const;

/** Writes top over bottom without simplifying. */
const raw = (top: bigint, bottom: bigint): string => `${top}/${bottom}`;

/** Adds the last step, dividing top and bottom by what they share, when there is anything to divide. */
export const simplifySteps = (top: bigint, bottom: bigint): WorkingStep[] => {
  const shared = hcf(top, bottom);
  const result = asFraction({ top: top / shared, bottom: bottom / shared });
  return shared > BigInt(1)
    ? [
        {
          label: `Divide the top and bottom by ${shared}`,
          sum: `(${top} ÷ ${shared}) / (${bottom} ÷ ${shared})`,
          result,
        },
      ]
    : [];
};

/** Works out two fractions with every step a teacher would expect. */
export const calculateFractions = (
  a: Rational,
  operation: Operation,
  b: Rational,
): { value?: Rational; steps: WorkingStep[]; error?: string } => {
  if (operation === "divide" && !b.top)
    return { steps: [], error: "You can't divide by 0" };
  const value = OPERATE[operation](a, b);
  const symbol = OPERATIONS.find((item) => item.value === operation)?.label;
  const steps: WorkingStep[] = [];

  if (operation === "add" || operation === "subtract") {
    const common = lcm(a.bottom, b.bottom);
    const [left, right] = [a, b].map(
      (part) => part.top * (common / part.bottom),
    );
    if (a.bottom !== b.bottom)
      steps.push({
        label: `Give both a bottom of ${common}, the lowest common multiple of ${a.bottom} and ${b.bottom}`,
        sum: `${asFraction(a)} ${symbol} ${asFraction(b)}`,
        result: `${raw(left, common)} ${symbol} ${raw(right, common)}`,
      });
    const top = operation === "add" ? left + right : left - right;
    steps.push(
      {
        label: operation === "add" ? "Add the tops" : "Subtract the tops",
        sum: `${left} ${symbol} ${right < BigInt(0) ? `(${right})` : right}`,
        result: raw(top, common),
      },
      ...simplifySteps(top, common),
    );
  } else {
    const second = operation === "divide" ? rational(b.bottom, b.top) : b;
    if (operation === "divide")
      steps.push({
        label: "Turn the second fraction upside down and multiply",
        sum: `${asFraction(a)} ÷ ${asFraction(b)}`,
        result: `${raw(a.top, a.bottom)} × ${raw(second.top, second.bottom)}`,
      });
    const top = a.top * second.top;
    const bottom = a.bottom * second.bottom;
    steps.push(
      {
        label: "Multiply the tops, then the bottoms",
        sum: `(${a.top} × ${second.top}) / (${a.bottom} × ${second.bottom})`,
        result: raw(top, bottom),
      },
      ...simplifySteps(top, bottom),
    );
  }
  if (asMixed(value) !== asFraction(value))
    steps.push({
      label: "Write it as a mixed number",
      sum: asFraction(value),
      result: asMixed(value),
    });
  return { value, steps };
};

/** Compares two fractions in words, e.g. "2/3 is larger". */
export const compareFractions = (a: Rational, b: Rational): string => {
  const difference = a.top * b.bottom - b.top * a.bottom;
  if (!difference) return "They are equal";
  return `${asFraction(difference > BigInt(0) ? a : b)} is larger`;
};
