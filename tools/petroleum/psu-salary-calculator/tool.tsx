"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, formatRupees as rupees } from "@/lib/money";

import { arrearsOf, monthOf, rentPercent } from "./logic";
import {
  IDA_BEFORE,
  IDA_NOW,
  IDA_SINCE,
  INCREMENT,
  PERKS_LIMIT,
  SCALES,
  type City,
} from "./rates";

const MODES = [
  { value: "month", label: "Monthly pay" },
  { value: "arrears", label: "IDA arrears" },
] as const;
const CITIES = [
  { value: "X", label: "X: 50 lakh people or more" },
  { value: "Y", label: "Y: 5 to 50 lakh people" },
  { value: "Z", label: "Z: below 5 lakh people" },
  { value: "none", label: "No HRA (company housing)" },
] as const;

/** Monthly pay of a PSU executive on the 2017 scales, and arrears of IDA. */
const PsuSalaryCalculator = () => {
  const [mode, setMode] = useState<"month" | "arrears">("month");
  const [city, setCity] = useState<City>("X");
  const { figure, clear } = useFigures(
    {
      basic: "60000",
      ida: String(IDA_NOW),
      perks: String(PERKS_LIMIT),
      fund: "12",
      other: "",
      before: String(IDA_BEFORE),
      months: "1",
    },
    { ida: String(IDA_NOW), before: String(IDA_BEFORE), fund: "12" },
    "en-IN",
  );
  const basic = figure("basic", { exclusiveMin: true, max: 1e7 });
  const ida = figure("ida", { min: -10, max: 1000 });
  const perks = figure("perks", { max: 100 });
  const fund = figure("fund", { max: 100 });
  const other = figure("other", { max: 1e7 });
  const before = figure("before", { min: -10, max: 1000 });
  const months = figure("months", { exclusiveMin: true, max: 60 });
  const hasPay =
    basic.number !== undefined &&
    ida.number !== undefined &&
    fund.number !== undefined;
  const pay =
    hasPay && perks.number !== undefined && !other.error
      ? {
          basic: basic.number!,
          ida: ida.number!,
          city,
          perks: perks.number,
          fund: fund.number!,
          other: other.number ?? 0,
        }
      : undefined;
  const month = mode === "month" && pay ? monthOf(pay) : undefined;
  const owed =
    mode === "arrears" &&
    hasPay &&
    before.number !== undefined &&
    months.number !== undefined
      ? arrearsOf({
          basic: basic.number!,
          before: before.number,
          after: ida.number!,
          months: months.number,
          fund: fund.number!,
          rent:
            rentPercent(city, ida.number!) - rentPercent(city, before.number),
        })
      : undefined;
  const monthRows =
    month && pay
      ? [
          { label: "Basic pay", value: rupees(pay.basic) },
          {
            label: `IDA at ${formatNumber(pay.ida, 1)}%`,
            value: rupees(month.allowance),
          },
          {
            label: `House rent at ${month.rentRate}%`,
            value: rupees(month.rent),
          },
          {
            label: `Perks at ${formatNumber(pay.perks)}%`,
            value: rupees(month.extras),
          },
          { label: "Gross pay", value: rupees(month.gross), strong: true },
          { label: "Your PF share", value: `−${rupees(month.provident)}` },
          ...(pay.other
            ? [{ label: "Other deductions", value: `−${rupees(pay.other)}` }]
            : []),
          { label: "Gross pay in a year", value: rupees(month.gross * 12) },
        ]
      : [];
  const owedRows = owed
    ? [
        { label: "More IDA in a month", value: rupees(owed.monthly) },
        ...(owed.house
          ? [{ label: "More house rent in a month", value: rupees(owed.house) }]
          : []),
        { label: "Arrears", value: rupees(owed.gross), strong: true },
        { label: "Your PF share", value: `−${rupees(owed.provident)}` },
      ]
    : [];

  return (
    <div className="space-y-6">
      <SegmentedControl
        label="What to work out"
        value={mode}
        onChange={setMode}
        options={MODES}
      />
      <CalculatorLayout
        inputs={
          <>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Basic pay"
                prefix="₹"
                hint="A month"
                {...basic.props}
              />
              {mode === "arrears" && (
                <NumberField
                  label="IDA paid so far"
                  suffix="%"
                  {...before.props}
                />
              )}
              <NumberField
                label={mode === "arrears" ? "New IDA" : "IDA"}
                suffix="%"
                hint={`${IDA_NOW}% from ${IDA_SINCE}, 2017 scales`}
                {...ida.props}
              />
              <SelectField
                label="City class for HRA"
                value={city}
                onChange={(value) => setCity(value as City)}
                options={CITIES}
              />
              {mode === "month" ? (
                <NumberField
                  label="Perks and allowances"
                  suffix="%"
                  hint={`Of basic pay, up to ${PERKS_LIMIT}%`}
                  {...perks.props}
                />
              ) : (
                <NumberField
                  label="Months paid at the old rate"
                  suffix="months"
                  {...months.props}
                />
              )}
              <NumberField
                label="Your PF share"
                suffix="%"
                hint="Of basic pay and IDA"
                {...fund.props}
              />
              {mode === "month" && (
                <NumberField
                  label="Other deductions (optional)"
                  prefix="₹"
                  hint="Pension, loans, club"
                  {...other.props}
                />
              )}
            </div>
            <FigureActions onClear={clear} />
          </>
        }
        results={
          month ? (
            <>
              <ResultHero
                label="In a month, before income tax"
                value={rupees(month.net)}
                note={`${rupees(month.gross)} before deductions`}
              />
              <ResultRows rows={monthRows} />
              <CopyButton
                label="Copy the pay"
                value={monthRows
                  .map(({ label, value }) => `${label}: ${value}`)
                  .join("\n")}
              />
            </>
          ) : owed ? (
            <>
              <ResultHero
                label={owed.net < 0 ? "To be recovered" : "Arrears to be paid"}
                value={rupees(Math.abs(owed.net))}
                note="Before income tax"
              />
              <ResultRows rows={owedRows} />
            </>
          ) : (
            <ResultEmpty>Enter basic pay, IDA and the shares</ResultEmpty>
          )
        }
      />
      {month && pay && (
        <FigureTable
          caption="A month at the start of each grade"
          head={["Grade", "Gross pay", "After PF", "Scale"]}
          rows={SCALES.map(({ grade, from, to }) => {
            const start = monthOf({ ...pay, basic: from, other: 0 });
            return [
              grade,
              rupees(start.gross),
              rupees(start.net),
              `${rupees(from)} to ${rupees(to)}`,
            ];
          })}
          note={`With the IDA, city and perks above. The next yearly increment of ${INCREMENT}% adds ${rupees(Math.round((pay.basic * INCREMENT) / 100))} to your basic pay before rounding.`}
        />
      )}
    </div>
  );
};

export default PsuSalaryCalculator;
