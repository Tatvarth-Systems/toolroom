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
import { SelectField } from "@/components/ui/select-field";
import { formatMoney, formatPercent } from "@/lib/money";

import {
  calculateSelfEmploymentTax,
  WAGE_BASE,
  type FilingStatus,
  type TaxYear,
} from "./logic";

const YEARS = [
  { value: "2026", label: "2026" },
  { value: "2027", label: "2027" },
] as const;

const STATUSES: readonly { value: FilingStatus; label: string }[] = [
  { value: "single", label: "Single or head of household" },
  { value: "joint", label: "Married filing jointly" },
  { value: "separate", label: "Married filing separately" },
];

const EXAMPLE = {
  income: "72,000",
  expenses: "12,000",
  wages: "",
  spouseWages: "",
};

/** Formats whole dollars, as tax forms allow. */
const dollars = (value: number): string =>
  formatMoney(Math.round(value), "USD");

/** US self-employment tax calculator UI: Social Security and Medicare on freelance or 1099 profit. */
const UsSelfEmploymentTaxCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE);
  const [yearText, setYearText] = useState<"2026" | "2027">("2026");
  const [status, setStatus] = useState<FilingStatus>("single");
  const year = Number(yearText) as TaxYear;

  const income = figure("income");
  const expenses = figure("expenses");
  const wages = figure("wages");
  const spouseWages = figure("spouseWages");

  const profit = (income.number ?? 0) - (expenses.number ?? 0);
  const result =
    income.number !== undefined &&
    [expenses, wages, spouseWages].every((item) => !item.error)
      ? calculateSelfEmploymentTax({
          year,
          status,
          profit,
          wages: wages.number ?? 0,
          spouseWages: spouseWages.number,
        })
      : undefined;
  const owes = result !== undefined && result.total > 0;

  const rows = result
    ? [
        { label: "Profit", value: dollars(profit) },
        {
          label: "Social Security, 12.4%",
          value: dollars(result.socialSecurity),
        },
        { label: "Medicare, 2.9%", value: dollars(result.medicare) },
        ...(result.additionalMedicare > 0
          ? [
              {
                label: "Additional Medicare, 0.9%",
                value: dollars(result.additionalMedicare),
              },
            ]
          : []),
        {
          label: "Total for the year",
          value: dollars(result.total),
          strong: true,
        },
        {
          label: "Each quarter, if paid in four parts",
          value: dollars(result.total / 4),
        },
        {
          label: "Deduction on your income tax",
          value: dollars(result.deduction),
        },
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Tax year</p>
            <SegmentedControl
              label="Tax year"
              options={YEARS}
              value={yearText}
              onChange={setYearText}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Self-employment income"
              prefix="$"
              hint="1099 work, freelance and business sales"
              {...income.props}
            />
            <NumberField
              label="Business expenses"
              prefix="$"
              hint="Costs you can deduct on Schedule C"
              {...expenses.props}
            />
            <SelectField
              label="Filing status"
              value={status}
              onChange={(value) => setStatus(value as FilingStatus)}
              options={STATUSES}
              hint="Surviving spouses use the first one"
            />
            <NumberField
              label="Wages from a job"
              prefix="$"
              hint="Optional, from your W-2 for the same year"
              {...wages.props}
            />
            {status === "joint" && (
              <NumberField
                label="Spouse's wages"
                prefix="$"
                hint="Optional, matters only for high incomes"
                {...spouseWages.props}
              />
            )}
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label={`Self-employment tax for ${yearText}`}
              value={owes ? dollars(result.total) : "None due"}
              note={
                owes
                  ? `${formatPercent((result.total / profit) * 100, 1)} of your profit, on top of income tax`
                  : "Net earnings are under $400"
              }
            />
            {owes && <ResultRows rows={rows} />}
            {owes && (
              <CopyButton
                value={rows
                  .map((row) => `${row.label}: ${row.value}`)
                  .join("\n")}
                label="Copy results"
              />
            )}
          </>
        ) : (
          <ResultEmpty>Enter your self-employment income</ResultEmpty>
        )
      }
      working={
        owes && (
          <Working
            steps={[
              {
                label: "Earnings the tax applies to",
                sum: `${dollars(profit)} × 92.35%`,
                result: dollars(result.netEarnings),
              },
              {
                label:
                  result.socialSecurityEarnings < result.netEarnings
                    ? `Social Security, on what is left of the ${dollars(WAGE_BASE[year])} limit`
                    : "Social Security",
                sum: `${dollars(result.socialSecurityEarnings)} × 12.4%`,
                result: dollars(result.socialSecurity),
              },
              {
                label: "Medicare",
                sum: `${dollars(result.netEarnings)} × 2.9%`,
                result: dollars(result.medicare),
              },
              ...(result.additionalMedicare > 0
                ? [
                    {
                      label: "Additional Medicare, above the threshold",
                      sum: `${dollars(result.additionalMedicare / 0.009)} × 0.9%`,
                      result: dollars(result.additionalMedicare),
                    },
                  ]
                : []),
              {
                label: "Half of the self-employment tax, as a deduction",
                sum: `${dollars(result.selfEmploymentTax)} ÷ 2`,
                result: dollars(result.deduction),
              },
            ]}
          />
        )
      }
    />
  );
};

export default UsSelfEmploymentTaxCalculator;
