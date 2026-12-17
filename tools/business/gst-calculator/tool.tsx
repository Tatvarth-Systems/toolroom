"use client";

import { useState } from "react";
import { Eraser } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { Working, type WorkingStep } from "@/components/tool/working";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import {
  GST_RATES,
  OLD_GST_RATES,
  type GstBreakup,
  type GstSupply,
} from "@/lib/gst";
import { formatMoney, readNumber, roundTo } from "@/lib/money";

import { calculateGst, type GstMode } from "./logic";

const MODES = [
  { value: "add", label: "Add GST" },
  { value: "remove", label: "Remove GST" },
] as const;

const SUPPLIES = [
  { value: "intra", label: "Same state" },
  { value: "inter", label: "Another state" },
] as const;

const CUSTOM = "custom";

/** Builds the working for adding or removing GST. */
const workingSteps = (
  mode: GstMode,
  supply: GstSupply,
  rate: number,
  result: GstBreakup,
): WorkingStep[] => {
  const steps: WorkingStep[] = [];
  if (mode === "remove") {
    steps.push({
      label: "Take GST out of the price",
      sum: `${formatMoney(result.total)} ÷ ${roundTo(1 + rate / 100, 6)}`,
      result: formatMoney(result.taxable),
    });
  }
  if (supply === "intra") {
    const half = `${roundTo(rate / 2, 4)}%`;
    steps.push(
      {
        label: `CGST, half of ${rate}%`,
        sum: `${formatMoney(result.taxable)} × ${half}`,
        result: formatMoney(result.cgst),
      },
      {
        label: "SGST, the other half",
        sum: `${formatMoney(result.taxable)} × ${half}`,
        result: formatMoney(result.sgst),
      },
    );
  } else {
    steps.push({
      label: "IGST, the full rate",
      sum: `${formatMoney(result.taxable)} × ${rate}%`,
      result: formatMoney(result.igst),
    });
  }
  steps.push({
    label: "Price with GST",
    sum: `${formatMoney(result.taxable)} + ${formatMoney(result.tax)}`,
    result: formatMoney(result.total),
  });
  return steps;
};

/** GST calculator UI: adds or removes GST and splits it into CGST and SGST, or IGST. */
const GstCalculator = () => {
  const [mode, setMode] = useState<GstMode>("add");
  const [supply, setSupply] = useState<GstSupply>("intra");
  const [amountText, setAmountText] = useState("25000");
  const [rateChoice, setRateChoice] = useState("18");
  const [customRate, setCustomRate] = useState("");

  const amount = readNumber(amountText);
  const typedRate = readNumber(customRate, { max: 100 });
  const rate = rateChoice === CUSTOM ? typedRate.value : Number(rateChoice);
  const result = calculateGst({ mode, supply, amount: amount.value, rate });

  /** Empties the amount and goes back to the most common rate. */
  const clear = () => {
    setAmountText("");
    setRateChoice("18");
    setCustomRate("");
  };

  const taxRows =
    result &&
    (supply === "intra"
      ? [
          { label: "CGST", value: formatMoney(result.cgst) },
          { label: "SGST or UTGST", value: formatMoney(result.sgst) },
        ]
      : [{ label: "IGST", value: formatMoney(result.igst) }]);
  const rows = result &&
    taxRows && [
      { label: "Value before GST", value: formatMoney(result.taxable) },
      ...taxRows,
      { label: `Total GST at ${rate}%`, value: formatMoney(result.tax) },
      {
        label: "Price with GST",
        value: formatMoney(result.total),
        strong: true,
      },
    ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What do you want to do?"
            options={MODES}
            value={mode}
            onChange={setMode}
            className="grid w-full grid-cols-2 sm:inline-flex sm:w-auto"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label={mode === "add" ? "Amount before GST" : "Price with GST"}
              prefix="₹"
              value={amountText}
              onChange={setAmountText}
              error={amount.error}
            />
            <Field id="gst-rate" label="GST rate">
              <Select
                id="gst-rate"
                value={rateChoice}
                onChange={(event) => setRateChoice(event.target.value)}
                className="h-10 w-full"
              >
                <optgroup label="Rates now">
                  {GST_RATES.map((value) => (
                    <option key={value} value={value}>
                      {value === 0 ? "0% (nil or exempt)" : `${value}%`}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Older invoices">
                  {OLD_GST_RATES.map((value) => (
                    <option key={value} value={value}>
                      {value}%
                    </option>
                  ))}
                </optgroup>
                <option value={CUSTOM}>Another rate…</option>
              </Select>
            </Field>
            {rateChoice === CUSTOM && (
              <NumberField
                label="Your rate"
                suffix="%"
                value={customRate}
                onChange={setCustomRate}
                error={typedRate.error}
                hint="The full rate, not half of it"
                className="sm:col-start-2"
              />
            )}
          </div>

          <div className="space-y-1.5">
            <p className="text-sm font-medium">Where is the buyer?</p>
            <SegmentedControl
              label="Where is the buyer?"
              options={SUPPLIES}
              value={supply}
              onChange={setSupply}
              className="grid w-full grid-cols-2 sm:inline-flex sm:w-auto"
            />
            <p className="text-xs leading-relaxed text-muted">
              {supply === "intra"
                ? "Same state as the seller: CGST and SGST, half each."
                : "Another state, or an SEZ unit: one IGST amount."}
            </p>
          </div>

          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={clear}>
              <Eraser aria-hidden="true" />
              Clear figures
            </Button>
          </div>
        </>
      }
      results={
        result && rows ? (
          <>
            <ResultHero
              label={mode === "add" ? "Price with GST" : "Value before GST"}
              value={formatMoney(
                mode === "add" ? result.total : result.taxable,
              )}
              note={`${formatMoney(result.tax)} of GST ${mode === "add" ? "added" : "was inside the price"}`}
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={rows.map((row) => `${row.label}: ${row.value}`).join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter an amount to see the GST</ResultEmpty>
        )
      }
      working={
        result &&
        rate !== undefined &&
        rate > 0 && <Working steps={workingSteps(mode, supply, rate, result)} />
      }
    />
  );
};

export default GstCalculator;
