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
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { GST_RATES } from "@/lib/gst";
import {
  formatMoney,
  formatNumber,
  formatPercent,
  readNumber,
  roundTo,
} from "@/lib/money";

import { calculateMargin, type MarginMode, type MarginResult } from "./logic";

const MODES = [
  { value: "cost-price", label: "Cost & price" },
  { value: "cost-margin", label: "Cost & margin" },
  { value: "cost-markup", label: "Cost & markup" },
  { value: "price-margin", label: "Price & margin" },
] as const;

const EXAMPLE = {
  cost: "350",
  price: "590",
  margin: "30",
  markup: "40",
  quantity: "1",
};
const BLANK = { cost: "", price: "", margin: "", markup: "", quantity: "1" };

/** Formats rupees rounded to the paisa. */
const rupees = (value: number): string => formatMoney(roundTo(value));

/** Formats a percentage, or a dash when it can't be worked out. */
const percentOrDash = (value: number | undefined): string =>
  value === undefined ? "–" : formatPercent(value);

/** Builds the step-by-step working for the chosen mode. */
const workingSteps = (
  mode: MarginMode,
  result: MarginResult,
  gstRate: number,
  priceIncludesGst: boolean,
  price: number | undefined,
  percent: string,
): WorkingStep[] => {
  const steps: WorkingStep[] = [];
  const knowsPrice = mode === "cost-price" || mode === "price-margin";
  const share = `${percent}%`;

  if (knowsPrice && priceIncludesGst && gstRate > 0 && price !== undefined) {
    steps.push({
      label: "Take GST out of the selling price",
      sum: `${rupees(price)} ÷ ${roundTo(1 + gstRate / 100, 4)}`,
      result: rupees(result.netPrice),
    });
  }
  if (mode === "cost-margin") {
    steps.push({
      label: "Price that gives your margin",
      sum: `${rupees(result.cost)} ÷ (1 − ${share})`,
      result: rupees(result.netPrice),
    });
  }
  if (mode === "cost-markup") {
    steps.push({
      label: "Cost plus markup",
      sum: `${rupees(result.cost)} + ${share}`,
      result: rupees(result.netPrice),
    });
  }
  if (mode === "price-margin") {
    steps.push({
      label: "Most the item can cost you",
      sum: `${rupees(result.netPrice)} × (1 − ${share})`,
      result: rupees(result.cost),
    });
  }
  steps.push({
    label: "Profit per unit",
    sum: `${rupees(result.netPrice)} − ${rupees(result.cost)}`,
    result: rupees(result.profit),
  });
  if (result.margin !== undefined) {
    steps.push({
      label: "Margin (profit ÷ price)",
      sum: `${rupees(result.profit)} ÷ ${rupees(result.netPrice)}`,
      result: formatPercent(result.margin),
    });
  }
  if (result.markup !== undefined) {
    steps.push({
      label: "Markup (profit ÷ cost)",
      sum: `${rupees(result.profit)} ÷ ${rupees(result.cost)}`,
      result: formatPercent(result.markup),
    });
  }
  if (!knowsPrice && gstRate > 0) {
    steps.push({
      label: "Price the customer pays, with GST",
      sum: `${rupees(result.netPrice)} + ${gstRate}%`,
      result: rupees(result.grossPrice),
    });
  }
  return steps;
};

/** Margin calculator UI: solves cost, price, margin or markup from any two, with GST. */
const MarginCalculator = () => {
  const [mode, setMode] = useState<MarginMode>("cost-price");
  const [fields, setFields] = useState(EXAMPLE);
  const [gstRate, setGstRate] = useState(18);
  const [priceIncludesGst, setPriceIncludesGst] = useState(true);

  /** Returns a change handler for one field. */
  const set = (key: keyof typeof fields) => (value: string) =>
    setFields((current) => ({ ...current, [key]: value }));

  const cost = readNumber(fields.cost);
  const price = readNumber(fields.price);
  const margin = readNumber(fields.margin, { max: 100, exclusiveMax: true });
  const markup = readNumber(fields.markup);
  const quantity = readNumber(fields.quantity);

  const needsPrice = mode === "cost-price" || mode === "price-margin";
  const result = calculateMargin({
    mode,
    cost: cost.value,
    price: price.value,
    margin: margin.value,
    markup: markup.value,
    gstRate,
    priceIncludesGst: needsPrice && priceIncludesGst,
    quantity: quantity.value ?? 1,
  });

  /** Picks the headline answer for what the visitor is trying to find. */
  const hero = (answer: MarginResult) => {
    const profit = `${rupees(Math.abs(answer.profit))} ${answer.profit < 0 ? "loss" : "profit"} on each unit`;
    const tone: "good" | "bad" | "default" =
      answer.profit > 0 ? "good" : answer.profit < 0 ? "bad" : "default";
    if (mode === "cost-price") {
      return {
        label: "Your profit margin",
        value: percentOrDash(answer.margin),
        note: profit,
        tone,
      };
    }
    if (mode === "price-margin") {
      return {
        label: "Highest cost you can pay",
        value: rupees(answer.cost),
        note: `${profit} at that cost`,
        tone: "default" as const,
      };
    }
    return {
      label: gstRate > 0 ? "Selling price with GST" : "Selling price",
      value: rupees(answer.grossPrice),
      note: profit,
      tone: "default" as const,
    };
  };

  const summary =
    result &&
    [
      `Cost: ${rupees(result.cost)}`,
      `Price before GST: ${rupees(result.netPrice)}`,
      `Price with ${gstRate}% GST: ${rupees(result.grossPrice)}`,
      `Profit per unit: ${rupees(result.profit)}`,
      `Margin: ${percentOrDash(result.margin)}`,
      `Markup: ${percentOrDash(result.markup)}`,
    ].join("\n");

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">What do you know?</p>
            <SegmentedControl
              label="What do you know?"
              options={MODES}
              value={mode}
              onChange={setMode}
              className="grid w-full grid-cols-2 sm:inline-flex sm:w-auto"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {mode !== "price-margin" && (
              <NumberField
                label="Cost per unit"
                prefix="₹"
                value={fields.cost}
                onChange={set("cost")}
                error={cost.error}
                hint="Before GST, if you claim input credit"
              />
            )}
            {needsPrice && (
              <NumberField
                label="Selling price per unit"
                prefix="₹"
                value={fields.price}
                onChange={set("price")}
                error={price.error}
              />
            )}
            {(mode === "cost-margin" || mode === "price-margin") && (
              <NumberField
                label="Target margin"
                suffix="%"
                value={fields.margin}
                onChange={set("margin")}
                error={margin.error}
                hint="Share of the selling price you keep"
              />
            )}
            {mode === "cost-markup" && (
              <NumberField
                label="Markup"
                suffix="%"
                value={fields.markup}
                onChange={set("markup")}
                error={markup.error}
                hint="Percentage added on top of cost"
              />
            )}
            <Field id="margin-gst" label="GST rate">
              <Select
                id="margin-gst"
                value={gstRate}
                onChange={(event) => setGstRate(Number(event.target.value))}
                className="h-10 w-full"
              >
                {GST_RATES.map((rate) => (
                  <option key={rate} value={rate}>
                    {rate === 0 ? "No GST" : `${rate}%`}
                  </option>
                ))}
              </Select>
            </Field>
            <NumberField
              label="Quantity"
              suffix="units"
              value={fields.quantity}
              onChange={set("quantity")}
              error={quantity.error}
              hint="For the total profit"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {needsPrice && gstRate > 0 ? (
              <Checkbox
                label="Selling price includes GST"
                checked={priceIncludesGst}
                onChange={(event) => setPriceIncludesGst(event.target.checked)}
              />
            ) : (
              <span />
            )}
            <Button variant="ghost" size="sm" onClick={() => setFields(BLANK)}>
              <Eraser aria-hidden="true" />
              Clear figures
            </Button>
          </div>
        </>
      }
      results={
        result ? (
          <>
            <ResultHero {...hero(result)} />
            <ResultRows
              rows={[
                { label: "Cost", value: rupees(result.cost) },
                { label: "Price before GST", value: rupees(result.netPrice) },
                ...(gstRate > 0
                  ? [
                      {
                        label: `Price with ${gstRate}% GST`,
                        value: rupees(result.grossPrice),
                      },
                    ]
                  : []),
                { label: "Margin", value: percentOrDash(result.margin) },
                { label: "Markup", value: percentOrDash(result.markup) },
                ...(quantity.error
                  ? []
                  : [
                      {
                        label: `Total profit on ${formatNumber(quantity.value ?? 1)} ${quantity.value === undefined || quantity.value === 1 ? "unit" : "units"}`,
                        value: rupees(result.totalProfit),
                        strong: true,
                      },
                    ]),
              ]}
            />
            <CopyButton value={summary ?? ""} label="Copy results" />
          </>
        ) : (
          <ResultEmpty>Fill in the figures to see your margin</ResultEmpty>
        )
      }
      working={
        result && (
          <Working
            steps={workingSteps(
              mode,
              result,
              gstRate,
              needsPrice && priceIncludesGst,
              price.value,
              (mode === "cost-markup" ? fields.markup : fields.margin).trim(),
            )}
          />
        )
      }
    />
  );
};

export default MarginCalculator;
