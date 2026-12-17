"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working, type WorkingStep } from "@/components/tool/working";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber, formatPercent, formatRupees } from "@/lib/money";

import { calculateAds, planBudget, type AdInput } from "./logic";

const MODES = [
  { value: "results", label: "Check results" },
  { value: "plan", label: "Plan a budget" },
] as const;

const EXAMPLE = {
  spend: "20,000",
  impressions: "1,60,000",
  clicks: "2,400",
  orders: "60",
  sales: "72,000",
  margin: "40",
  cpc: "12",
  conversionRate: "2",
  orderValue: "1,500",
};

/** Writes a return on ad spend, e.g. "3.6x". */
const multiple = (value: number): string => `${formatNumber(value, 2)}x`;

/** Ad metrics calculator UI: every common ad measure from one set of figures, or an estimate for a budget. */
const AdMetricsCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE);
  const [mode, setMode] = useState<"results" | "plan">("results");
  const [addGst, setAddGst] = useState(false);

  const spend = figure("spend");
  const impressions = figure("impressions");
  const clicks = figure("clicks");
  const orders = figure("orders");
  const sales = figure("sales");
  const margin = figure("margin", { max: 100 });
  const cpc = figure("cpc", { exclusiveMin: true });
  const conversionRate = figure("conversionRate", { max: 100 });
  const orderValue = figure("orderValue");

  /** Gathers the figures for the chosen mode, or nothing while a needed one is missing. */
  const readInput = (): AdInput | undefined => {
    if (spend.number === undefined) return undefined;
    if (mode === "results") {
      return {
        spend: spend.number,
        impressions: impressions.number,
        clicks: clicks.number,
        orders: orders.number,
        sales: sales.number,
        margin: margin.number,
        addGst,
      };
    }
    return cpc.number === undefined ||
      conversionRate.number === undefined ||
      orderValue.number === undefined
      ? undefined
      : {
          ...planBudget({
            budget: spend.number,
            cpc: cpc.number,
            conversionRate: conversionRate.number,
            orderValue: orderValue.number,
          }),
          margin: margin.number,
          addGst,
        };
  };

  const input = readInput();
  const result = input && calculateAds(input);
  const planned = mode === "plan";

  /** Lists a measure only when the figures allow it. */
  const row = (
    label: string,
    value: number | undefined,
    format: (value: number) => string,
    strong = false,
  ) => (value === undefined ? [] : [{ label, value: format(value), strong }]);

  const rows =
    result && input
      ? [
          ...(planned
            ? [
                ...row("Clicks", input.clicks, (value) =>
                  formatNumber(value, 0),
                ),
                ...row("Orders", input.orders, (value) =>
                  formatNumber(value, 1),
                ),
                ...row("Sales", input.sales, formatRupees),
              ]
            : []),
          ...(addGst ? row("Ad cost with GST", result.cost, formatRupees) : []),
          ...row("Cost per 1,000 views (CPM)", result.cpm, formatRupees),
          ...row("Click rate (CTR)", result.ctr, formatPercent),
          ...row("Cost per click (CPC)", result.cpc, formatRupees),
          ...(planned
            ? []
            : row("Conversion rate", result.conversionRate, formatPercent)),
          ...row("Cost per order (CPA)", result.cpa, formatRupees),
          ...row("Average order value", result.averageOrder, formatRupees),
          ...row(
            "Most you can pay per order",
            result.breakEvenCpa,
            formatRupees,
          ),
          ...row("Return on ad spend (ROAS)", result.roas, multiple),
          ...row("Break-even ROAS", result.breakEvenRoas, multiple),
          ...row(
            (result.profit ?? 0) < 0
              ? "Loss after ad cost"
              : "Profit after ad cost",
            result.profit === undefined ? undefined : Math.abs(result.profit),
            formatRupees,
            true,
          ),
        ]
      : [];

  /** Picks the most useful answer the figures allow. */
  const hero = () => {
    if (result?.roas !== undefined) {
      const { roas, breakEvenRoas, profit } = result;
      return {
        label: planned ? "Likely return on ad spend" : "Return on ad spend",
        value: multiple(roas),
        tone:
          profit === undefined
            ? ("default" as const)
            : profit < 0
              ? ("bad" as const)
              : ("good" as const),
        note: `${formatRupees(roas)} of sales for each ₹1 spent${
          breakEvenRoas === undefined
            ? ""
            : `. You need ${multiple(breakEvenRoas)} to break even`
        }`,
      };
    }
    if (result?.cpa !== undefined)
      return { label: "Cost per order", value: formatRupees(result.cpa) };
    if (result?.cpc !== undefined)
      return { label: "Cost per click", value: formatRupees(result.cpc) };
    if (result?.cpm !== undefined)
      return { label: "Cost per 1,000 views", value: formatRupees(result.cpm) };
    return undefined;
  };
  const answer = hero();

  const cost = formatRupees(result?.cost ?? 0);
  /** Shows a step only when its answer exists. */
  const step = (
    label: string,
    sum: string,
    value: number | undefined,
    format: (value: number) => string,
  ): WorkingStep[] =>
    value === undefined ? [] : [{ label, sum, result: format(value) }];

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What to work out"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label={planned ? "Budget" : "Ad spend"}
              prefix="₹"
              hint="Before GST"
              {...spend.props}
            />
            {planned ? (
              <>
                <NumberField
                  label="Cost per click you expect"
                  prefix="₹"
                  {...cpc.props}
                />
                <NumberField
                  label="Clicks that become orders"
                  suffix="%"
                  {...conversionRate.props}
                />
                <NumberField
                  label="Average order value"
                  prefix="₹"
                  hint="Before GST"
                  {...orderValue.props}
                />
              </>
            ) : (
              <>
                <NumberField
                  label="Views (impressions)"
                  {...impressions.props}
                />
                <NumberField label="Clicks" {...clicks.props} />
                <NumberField label="Orders or leads" {...orders.props} />
                <NumberField
                  label="Sales from the ads"
                  prefix="₹"
                  hint="Before GST"
                  {...sales.props}
                />
              </>
            )}
            <NumberField
              label="Profit margin on sales"
              suffix="%"
              hint="Before ad costs. Shows if the ads pay"
              {...margin.props}
            />
          </div>
          <FigureActions onClear={clear}>
            <Checkbox
              label="Add 18% GST I can't claim back"
              checked={addGst}
              onChange={(event) => setAddGst(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        answer ? (
          <>
            <ResultHero {...answer} />
            <ResultRows rows={rows} />
            <CopyButton
              value={rows
                .map((item) => `${item.label}: ${item.value}`)
                .join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {planned
              ? "Enter a budget, cost per click, conversion rate and order value"
              : "Enter the spend and any other figure you have"}
          </ResultEmpty>
        )
      }
      working={
        result &&
        input && (
          <Working
            steps={[
              ...(addGst
                ? step(
                    "Ad cost with GST",
                    `${formatRupees(input.spend ?? 0)} + 18%`,
                    result.cost,
                    formatRupees,
                  )
                : []),
              ...step(
                "CPM",
                `${cost} ÷ ${formatNumber(input.impressions ?? 0)} × 1,000`,
                result.cpm,
                formatRupees,
              ),
              ...step(
                "CTR",
                `${formatNumber(input.clicks ?? 0)} ÷ ${formatNumber(input.impressions ?? 0)}`,
                result.ctr,
                formatPercent,
              ),
              ...step(
                "CPC",
                `${cost} ÷ ${formatNumber(input.clicks ?? 0)} clicks`,
                result.cpc,
                formatRupees,
              ),
              ...step(
                "CPA",
                `${cost} ÷ ${formatNumber(input.orders ?? 0)} orders`,
                result.cpa,
                formatRupees,
              ),
              ...step(
                "ROAS",
                `${formatRupees(input.sales ?? 0)} ÷ ${cost}`,
                result.roas,
                multiple,
              ),
              ...step(
                "Break-even ROAS",
                `100 ÷ ${formatNumber(input.margin ?? 0)}`,
                result.breakEvenRoas,
                multiple,
              ),
              ...step(
                (result.profit ?? 0) < 0 ? "Loss" : "Profit",
                `${formatRupees(input.sales ?? 0)} × ${formatNumber(input.margin ?? 0)}% − ${cost}`,
                result.profit,
                formatRupees,
              ),
            ]}
          />
        )
      }
    />
  );
};

export default AdMetricsCalculator;
