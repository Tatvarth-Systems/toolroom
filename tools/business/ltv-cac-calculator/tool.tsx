"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber, formatRupees } from "@/lib/money";

import { calculateLtv, type Buying } from "./logic";

const KINDS = [
  { value: "repeat", label: "Buy now and then" },
  { value: "subscription", label: "Pay every month" },
] as const;

const EXAMPLE = {
  orderValue: "900",
  ordersPerYear: "4",
  years: "2",
  monthlyFee: "500",
  churn: "5",
  margin: "50",
  spend: "60,000",
  newCustomers: "100",
};

/** LTV and CAC calculator UI: what a customer is worth against what it costs to win one. */
const LtvCacCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE);
  const [kind, setKind] = useState<Buying["kind"]>("repeat");

  const orderValue = figure("orderValue");
  const ordersPerYear = figure("ordersPerYear");
  const years = figure("years");
  const monthlyFee = figure("monthlyFee");
  const churn = figure("churn", { exclusiveMin: true, max: 100 });
  const margin = figure("margin", { max: 100 });
  const spend = figure("spend");
  const newCustomers = figure("newCustomers", { exclusiveMin: true });

  /** Puts together how customers buy, once those figures are in. */
  const readBuying = (): Buying | undefined => {
    if (kind === "repeat") {
      return orderValue.number === undefined ||
        ordersPerYear.number === undefined ||
        years.number === undefined
        ? undefined
        : {
            kind,
            orderValue: orderValue.number,
            ordersPerYear: ordersPerYear.number,
            years: years.number,
          };
    }
    return monthlyFee.number === undefined || churn.number === undefined
      ? undefined
      : { kind, monthlyFee: monthlyFee.number, churn: churn.number };
  };

  const buying = readBuying();
  const result =
    buying && margin.number !== undefined
      ? calculateLtv({
          buying,
          margin: margin.number,
          spend: spend.number,
          newCustomers: newCustomers.number,
        })
      : undefined;
  const ratio = result?.ratio;
  // Rounding 0.96 up to 1 would hide that every customer loses money.
  const ratioText =
    ratio === undefined
      ? undefined
      : `${formatNumber(Math.floor(ratio * 10 + 1e-9) / 10, 1)} : 1`;

  /** Explains a ratio in plain words. */
  const verdict = (value: number): string => {
    if (value < 1) return "You lose money on every new customer";
    if (value < 3)
      return "You earn back the cost, but little is left for rent and salaries";
    return "A customer earns back well over what you spent to win them";
  };

  const rows = result
    ? [
        {
          label: "Customer lifetime value (LTV)",
          value: formatRupees(result.ltv),
        },
        ...(result.cac === undefined
          ? []
          : [
              {
                label: "Cost to win a customer (CAC)",
                value: formatRupees(result.cac),
              },
            ]),
        ...(ratioText === undefined
          ? []
          : [{ label: "LTV to CAC", value: ratioText }]),
        ...(result.paybackMonths === undefined
          ? []
          : [
              {
                label: "Months to earn it back",
                value: formatNumber(result.paybackMonths, 1),
                strong: true,
              },
            ]),
        {
          label: "Profit per customer each month",
          value: formatRupees(result.monthlyProfit),
        },
        {
          label: "Average time as a customer",
          value: `${formatNumber(result.lifetimeMonths, 1)} months`,
        },
        {
          label: "Sales over that time",
          value: formatRupees(result.lifetimeSales),
        },
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">How do customers buy?</p>
            <SegmentedControl
              label="How do customers buy?"
              options={KINDS}
              value={kind}
              onChange={setKind}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {kind === "repeat" ? (
              <>
                <NumberField
                  label="Average order"
                  prefix="₹"
                  hint="Before GST"
                  {...orderValue.props}
                />
                <NumberField
                  label="Orders in a year"
                  hint="From one customer"
                  {...ordersPerYear.props}
                />
                <NumberField
                  label="Keeps buying for"
                  suffix="years"
                  {...years.props}
                />
              </>
            ) : (
              <>
                <NumberField
                  label="Monthly fee"
                  prefix="₹"
                  hint="Before GST"
                  {...monthlyFee.props}
                />
                <NumberField
                  label="Customers who leave each month"
                  suffix="%"
                  hint="Left last month ÷ had at the start"
                  {...churn.props}
                />
              </>
            )}
            <NumberField
              label="Profit margin on sales"
              suffix="%"
              hint="After product and delivery costs, before marketing"
              {...margin.props}
            />
          </div>
          <fieldset className="space-y-4">
            <legend className="font-medium">Winning customers</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="Marketing and sales spend"
                prefix="₹"
                hint="Ads, commissions, salaries of sales staff"
                {...spend.props}
              />
              <NumberField
                label="New customers won"
                hint="In the same period, first-time buyers only"
                {...newCustomers.props}
              />
            </div>
          </fieldset>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        result ? (
          <>
            {ratio === undefined || ratioText === undefined ? (
              <ResultHero
                label="A customer is worth"
                value={formatRupees(result.ltv)}
                note="in profit over their whole time with you"
              />
            ) : (
              <ResultHero
                label="LTV to CAC"
                value={ratioText}
                note={verdict(ratio)}
                tone={ratio < 1 ? "bad" : ratio < 3 ? "default" : "good"}
              />
            )}
            <ResultRows rows={rows} />
            <CopyButton
              value={rows.map((row) => `${row.label}: ${row.value}`).join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter how much and how often customers buy</ResultEmpty>
        )
      }
      working={
        result &&
        buying && (
          <Working
            steps={[
              buying.kind === "repeat"
                ? {
                    label: "Sales to one customer",
                    sum: `${formatRupees(buying.orderValue)} × ${formatNumber(buying.ordersPerYear)} a year × ${formatNumber(buying.years)} years`,
                    result: formatRupees(result.lifetimeSales),
                  }
                : {
                    label: "Months a customer stays",
                    sum: `100 ÷ ${formatNumber(buying.churn)}`,
                    result: formatNumber(result.lifetimeMonths, 1),
                  },
              {
                label: "Lifetime value, in profit",
                sum:
                  buying.kind === "repeat"
                    ? `${formatRupees(result.lifetimeSales)} × ${formatNumber(margin.number ?? 0)}%`
                    : `${formatRupees(buying.monthlyFee)} × ${formatNumber(result.lifetimeMonths, 1)} × ${formatNumber(margin.number ?? 0)}%`,
                result: formatRupees(result.ltv),
              },
              ...(result.cac === undefined
                ? []
                : [
                    {
                      label: "Cost to win a customer",
                      sum: `${formatRupees(spend.number ?? 0)} ÷ ${formatNumber(newCustomers.number ?? 0)}`,
                      result: formatRupees(result.cac),
                    },
                  ]),
              ...(ratioText === undefined || result.cac === undefined
                ? []
                : [
                    {
                      label: "LTV to CAC",
                      sum: `${formatRupees(result.ltv)} ÷ ${formatRupees(result.cac)}`,
                      result: ratioText,
                    },
                  ]),
            ]}
          />
        )
      }
    />
  );
};

export default LtvCacCalculator;
