import type { WorkingStep } from "@/components/tool/working";
import { formatNumber, roundTo } from "@/lib/money";

export const MODES = [
  {
    value: "of",
    label: "What is X% of a number?",
    first: "Percentage",
    second: "Of this number",
  },
  {
    value: "share",
    label: "One number as a % of another",
    first: "This number",
    second: "Out of",
  },
  {
    value: "change",
    label: "Percentage increase or decrease",
    first: "Old value",
    second: "New value",
  },
  {
    value: "adjust",
    label: "Add or take away a percentage",
    first: "Number",
    second: "Percentage",
  },
  {
    value: "whole",
    label: "Find the whole from a part",
    first: "This number",
    second: "Is this percentage of the whole",
  },
  {
    value: "before",
    label: "Find the value before a change",
    first: "Value after the change",
    second: "Percentage it changed by",
  },
] as const;

export type PercentageMode = (typeof MODES)[number]["value"];

export type PercentageAnswer = {
  label: string;
  value: string;
  note?: string;
  rows: { label: string; value: string }[];
  steps: WorkingStep[];
};

/** Formats a result with up to six decimals. */
const show = (value: number): string => formatNumber(roundTo(value, 6), 6);

/** Works out one kind of percentage question; returns a message when the numbers have no answer. */
export const solvePercentage = (
  mode: PercentageMode,
  a: number,
  b: number,
): { answer?: PercentageAnswer; error?: string } => {
  if (mode === "of") {
    const part = (a / 100) * b;
    return {
      answer: {
        label: `${show(a)}% of ${show(b)}`,
        value: show(part),
        rows: [
          { label: `${show(b)} plus ${show(a)}%`, value: show(b + part) },
          { label: `${show(b)} minus ${show(a)}%`, value: show(b - part) },
        ],
        steps: [
          {
            label: "Find 1% of the number",
            sum: `${show(b)} ÷ 100`,
            result: show(b / 100),
          },
          {
            label: `Multiply by ${show(a)}`,
            sum: `${show(b / 100)} × ${show(a)}`,
            result: show(part),
          },
        ],
      },
    };
  }

  if (mode === "share") {
    if (b === 0) return { error: "Nothing can be a percentage of 0" };
    const share = (a / b) * 100;
    return {
      answer: {
        label: `${show(a)} out of ${show(b)}`,
        value: `${show(share)}%`,
        rows: [
          { label: "The rest", value: `${show(100 - share)}%` },
          { label: "As a decimal", value: show(a / b) },
        ],
        steps: [
          {
            label: "Divide the part by the whole",
            sum: `${show(a)} ÷ ${show(b)}`,
            result: show(a / b),
          },
          {
            label: "Multiply by 100",
            sum: `${show(a / b)} × 100`,
            result: `${show(share)}%`,
          },
        ],
      },
    };
  }

  if (mode === "change") {
    if (a === 0) return { error: "A change from 0 has no percentage" };
    const difference = b - a;
    // Dividing by the size of the old value keeps the direction right when it is negative.
    const change = (difference / Math.abs(a)) * 100;
    return {
      answer: {
        label:
          change === 0 ? "No change" : change > 0 ? "Increase" : "Decrease",
        value: `${show(Math.abs(change))}%`,
        note: `From ${show(a)} to ${show(b)}`,
        rows: [
          { label: "Difference", value: show(difference) },
          { label: "New value ÷ old value", value: `${show(b / a)} times` },
        ],
        steps: [
          {
            label: "Find the difference",
            sum: `${show(b)} − ${show(a)}`,
            result: show(difference),
          },
          {
            label: "Divide by the old value",
            sum: `${show(difference)} ÷ ${show(Math.abs(a))}`,
            result: show(difference / Math.abs(a)),
          },
          {
            label: "Multiply by 100",
            sum: `${show(difference / Math.abs(a))} × 100`,
            result: `${show(change)}%`,
          },
        ],
      },
    };
  }

  if (mode === "adjust") {
    const part = (b / 100) * a;
    return {
      answer: {
        label: `${show(a)} plus ${show(b)}%`,
        value: show(a + part),
        rows: [
          { label: `${show(a)} minus ${show(b)}%`, value: show(a - part) },
          { label: `${show(b)}% on its own`, value: show(part) },
        ],
        steps: [
          {
            label: "Find the percentage",
            sum: `${show(a)} × ${show(b)} ÷ 100`,
            result: show(part),
          },
          {
            label: "Add it",
            sum: `${show(a)} + ${show(part)}`,
            result: show(a + part),
          },
          {
            label: "Or take it away",
            sum: `${show(a)} − ${show(part)}`,
            result: show(a - part),
          },
        ],
      },
    };
  }

  if (mode === "whole") {
    if (b === 0) return { error: "The percentage can't be 0" };
    const whole = (a / b) * 100;
    return {
      answer: {
        label: `${show(a)} is ${show(b)}% of`,
        value: show(whole),
        rows: [{ label: "The rest", value: show(whole - a) }],
        steps: [
          {
            label: "Find 1%",
            sum: `${show(a)} ÷ ${show(b)}`,
            result: show(a / b),
          },
          {
            label: "Multiply by 100",
            sum: `${show(a / b)} × 100`,
            result: show(whole),
          },
        ],
      },
    };
  }

  const beforeRise = a / (1 + b / 100);
  const fell = b < 100 ? a / (1 - b / 100) : undefined;
  if (b <= -100) return { error: "Must be more than −100%" };
  return {
    answer: {
      label: `Before a ${show(b)}% increase`,
      value: show(beforeRise),
      rows: [
        {
          label: `Before a ${show(b)}% decrease`,
          value: fell === undefined ? "Not possible" : show(fell),
        },
        { label: "Amount added by the increase", value: show(a - beforeRise) },
      ],
      steps: [
        {
          label: "After an increase, divide by",
          sum: `1 + ${show(b)} ÷ 100`,
          result: show(1 + b / 100),
        },
        {
          label: "Value before the increase",
          sum: `${show(a)} ÷ ${show(1 + b / 100)}`,
          result: show(beforeRise),
        },
        ...(fell === undefined
          ? []
          : [
              {
                label: "After a decrease, divide by",
                sum: `1 − ${show(b)} ÷ 100`,
                result: show(1 - b / 100),
              },
              {
                label: "Value before the decrease",
                sum: `${show(a)} ÷ ${show(1 - b / 100)}`,
                result: show(fell),
              },
            ]),
      ],
    },
  };
};
