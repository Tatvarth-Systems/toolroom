"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions } from "@/components/tool/figures";
import { Working, type WorkingStep } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { formatPercent } from "@/lib/money";

import {
  asDecimal,
  asFraction,
  asMixed,
  parseRational,
  toNumber,
  type RationalResult,
} from "../_kit/rational";
import {
  calculateFractions,
  compareFractions,
  OPERATIONS,
  simplifySteps,
  type Operation,
} from "./logic";

/** Shows how a typed number became a simple fraction, when the two look different. */
const readingStep = (
  which: string,
  text: string,
  { value }: RationalResult,
): WorkingStep[] => {
  const typed = text.trim();
  return value && asFraction(value) !== typed.replace(/\s*\/\s*/, "/")
    ? [
        {
          label: `Write the ${which} number as a simple fraction`,
          sum: typed,
          result: asFraction(value),
        },
      ]
    : [];
};

/** Fraction calculator that adds, subtracts, multiplies, divides or just simplifies. */
const FractionCalculator = () => {
  const [first, setFirst] = useState("1 1/2");
  const [second, setSecond] = useState("2/3");
  const [operation, setOperation] = useState<Operation>("add");

  const a = parseRational(first);
  const b = parseRational(second);
  const solved =
    a.value && b.value && calculateFractions(a.value, operation, b.value);
  // With the second box blank there is nothing to work out, so the first number is simplified.
  const value = second.trim() ? solved?.value : a.value;
  const steps = second.trim()
    ? [
        ...readingStep("first", first, a),
        ...readingStep("second", second, b),
        ...(solved?.steps ?? []),
      ]
    : a.raw
      ? simplifySteps(a.raw.top, a.raw.bottom)
      : [];
  const symbol = OPERATIONS.find((item) => item.value === operation)?.label;

  return (
    <CalculatorLayout
      inputs={
        <>
          <TextField
            label="First number"
            value={first}
            onChange={setFirst}
            error={a.error}
            hint="A fraction, mixed number or decimal: 3/4, 1 1/2 or 0.75"
            spellCheck={false}
          />
          <SegmentedControl
            label="Operation"
            options={OPERATIONS}
            value={operation}
            onChange={setOperation}
          />
          <TextField
            label="Second number"
            value={second}
            onChange={setSecond}
            error={b.error ?? solved?.error}
            hint="Leave blank to simplify or convert the first number"
            spellCheck={false}
          />
          <FigureActions
            onClear={() => {
              setFirst("");
              setSecond("");
            }}
          />
        </>
      }
      results={
        value ? (
          <>
            <ResultHero
              label={
                second.trim()
                  ? `${first.trim()} ${symbol} ${second.trim()}`
                  : `${first.trim()} in lowest terms`
              }
              value={asMixed(value)}
            />
            <ResultRows
              rows={[
                { label: "As a fraction", value: asFraction(value) },
                { label: "As a decimal", value: asDecimal(value) },
                {
                  label: "As a percentage",
                  value: formatPercent(toNumber(value) * 100, 4),
                },
                ...(a.value && b.value
                  ? [
                      {
                        label: "Comparing the two",
                        value: compareFractions(a.value, b.value),
                      },
                    ]
                  : []),
              ]}
            />
            {asDecimal(value).includes("(") && (
              <p className="text-xs text-muted">
                Digits in brackets repeat for ever.
              </p>
            )}
            <CopyButton value={asMixed(value)} label="Copy answer" />
          </>
        ) : (
          <ResultEmpty>Enter a fraction to begin</ResultEmpty>
        )
      }
      working={value && steps.length > 0 && <Working steps={steps} />}
    />
  );
};

export default FractionCalculator;
