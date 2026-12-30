"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, formatPercent, roundTo } from "@/lib/money";

import { cad, cadCents } from "../_kit/canada";
import { LoanTable } from "../../calculators/_kit/loan-table";
import { describeMonths } from "../../calculators/_kit/term";
import {
  calculateMortgage,
  INSURED_PRICE_LIMIT,
  LONG_SURCHARGE,
  type Frequency,
  type RateType,
} from "./logic";

const RATE_TYPES: readonly { value: RateType; label: string }[] = [
  { value: "fixed", label: "Fixed rate" },
  { value: "variable", label: "Variable rate" },
];

const DOWN_UNITS = [
  { value: "percent", label: "%" },
  { value: "dollars", label: "$" },
] as const;

const FREQUENCY_NAMES: Readonly<
  Record<Frequency, { label: string; each: string }>
> = {
  monthly: { label: "Monthly", each: "Monthly payment" },
  semiMonthly: {
    label: "Semi-monthly (24 a year)",
    each: "Payment twice a month",
  },
  biweekly: { label: "Bi-weekly (26 a year)", each: "Payment every two weeks" },
  fastBiweekly: {
    label: "Accelerated bi-weekly",
    each: "Payment every two weeks",
  },
  weekly: { label: "Weekly (52 a year)", each: "Weekly payment" },
  fastWeekly: { label: "Accelerated weekly", each: "Weekly payment" },
};

const FREQUENCY_OPTIONS = Object.entries(FREQUENCY_NAMES).map(
  ([value, { label }]) => ({ value, label }),
);

/** Writes a list of years as choices. */
const yearOptions = (years: readonly number[]) =>
  years.map((value) => ({
    value: String(value),
    label: `${value} ${value === 1 ? "year" : "years"}`,
  }));

const AMORTIZATIONS = yearOptions([30, 25, 20, 15, 10]);
const TERMS = yearOptions([1, 2, 3, 4, 5, 7, 10]);

const EXAMPLE = {
  price: "600,000",
  percent: "10",
  dollars: "60,000",
  rate: "4.5",
  extra: "",
};

/** Canadian mortgage calculator UI: price, down payment and rate in; payment, insurance and renewal balance out. */
const CanadaMortgageCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE, {}, "en-CA");
  const [unit, setUnit] =
    useState<(typeof DOWN_UNITS)[number]["value"]>("percent");
  const [rateType, setRateType] = useState<RateType>("fixed");
  const [years, setYears] = useState("25");
  const [term, setTerm] = useState("5");
  const [frequency, setFrequency] = useState<Frequency>("monthly");

  const price = figure("price", { max: 1e9, exclusiveMin: true });
  const down = figure(
    unit,
    unit === "percent"
      ? { max: 100, exclusiveMax: true }
      : { max: price.number, exclusiveMax: true },
  );
  const rate = figure("rate", { max: 30 });
  const extra = figure("extra", { max: 1e9 });

  const downAmount =
    unit === "percent"
      ? ((price.number ?? 0) * (down.number ?? 0)) / 100
      : (down.number ?? 0);
  const answer =
    price.number !== undefined &&
    rate.number !== undefined &&
    !down.error &&
    !extra.error
      ? calculateMortgage({
          price: price.number,
          down: downAmount,
          yearlyPercent: rate.number,
          rateType,
          years: Number(years),
          term: Number(term),
          frequency,
          extra: extra.number ?? 0,
        })
      : undefined;
  const cleared = answer
    ? describeMonths(Math.ceil(answer.yearsToPay * 12 - 1e-9))
    : "";

  const rows = answer
    ? [
        ...(answer.premium > 0
          ? [
              {
                label: `Mortgage insurance (${roundTo(answer.premiumRate)}%)`,
                value: cad(answer.premium),
              },
            ]
          : []),
        { label: "Mortgage amount", value: cad(answer.loan) },
        {
          label: `Interest in the first ${term === "1" ? "year" : `${term} years`}`,
          value: cad(answer.termInterest),
        },
        { label: "Left to renew", value: cad(answer.balance), strong: true },
        { label: "Total interest at this rate", value: cad(answer.interest) },
        { label: "Paid off in", value: cleared },
      ]
    : [];

  const checks: Check[] = [];
  if (answer && price.number !== undefined) {
    const saved = answer.monthlyInterest - answer.interest;
    if (downAmount < answer.minimumDown - 0.005)
      checks.push({
        level: "missing",
        text: `The smallest down payment for this price is ${cad(answer.minimumDown)}${price.number >= INSURED_PRICE_LIMIT ? ", because homes from $1.5 million can't have an insured mortgage" : ""}.`,
      });
    if (answer.premium > 0) {
      checks.push({
        level: "advice",
        text: `With less than 20% down you need mortgage insurance. The ${cad(answer.premium)} is added to the loan. In Ontario, Quebec and Saskatchewan, sales tax on it is due in cash at closing.`,
      });
      if (years === "30")
        checks.push({
          level: "advice",
          text: `An insured mortgage over 30 years is only for first-time buyers and newly built homes. It adds ${LONG_SURCHARGE}% to the premium.`,
        });
    }
    if (saved > 1000)
      checks.push({
        level: "good",
        text: `Compared with plain monthly payments, you save ${cad(saved)} in interest and finish after ${cleared}.`,
      });
    checks.push({
      level: "advice",
      text: `Lenders usually test whether you could pay ${formatPercent(answer.testRate)}. That would be ${cad(answer.testPayment)} a month.`,
    });
  }

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="Type of rate"
            options={RATE_TYPES}
            value={rateType}
            onChange={setRateType}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Home price" prefix="$" {...price.props} />
            <div className="flex items-start gap-2">
              <NumberField
                key={unit}
                label="Down payment"
                prefix={unit === "dollars" ? "$" : undefined}
                suffix={unit === "percent" ? "%" : undefined}
                hint={
                  answer &&
                  (unit === "percent"
                    ? cad(downAmount)
                    : formatPercent(answer.downPercent, 1))
                }
                className="min-w-0 flex-1"
                {...down.props}
              />
              <SegmentedControl
                label="Down payment in"
                options={DOWN_UNITS}
                value={unit}
                onChange={setUnit}
                className="mt-6.5"
              />
            </div>
            <NumberField label="Interest rate" suffix="%" {...rate.props} />
            <SelectField
              label="Amortization"
              value={years}
              onChange={setYears}
              options={AMORTIZATIONS}
              hint="Time to pay it all off"
            />
            <SelectField
              label="Term"
              value={term}
              onChange={setTerm}
              options={TERMS}
              hint="Time until you renew"
            />
            <SelectField
              label="How often you pay"
              value={frequency}
              onChange={(value) => setFrequency(value as Frequency)}
              options={FREQUENCY_OPTIONS}
            />
            <NumberField
              label="Extra with each payment"
              prefix="$"
              hint="Optional. Check your prepayment limit"
              {...extra.props}
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        answer ? (
          <>
            <ResultHero
              label={FREQUENCY_NAMES[frequency].each}
              value={cadCents(answer.payment)}
              note={`${cad(answer.loan)} over ${years} years at ${rate.number}% ${rateType}`}
            />
            <ResultRows rows={rows} />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                `${FREQUENCY_NAMES[frequency].each}: ${cadCents(answer.payment)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            Enter the price and the rate to see a payment
          </ResultEmpty>
        )
      }
      working={
        answer && (
          <div className="space-y-6">
            <Working
              steps={[
                {
                  label: "Mortgage",
                  sum: `${cad(price.number ?? 0)} − ${cad(downAmount)} down${answer.premium > 0 ? ` + ${cad(answer.premium)} insurance` : ""}`,
                  result: cad(answer.loan),
                },
                {
                  label: "Rate for one payment",
                  sum:
                    rateType === "fixed"
                      ? `(1 + ${rate.number}% ÷ 2)^(2 ÷ ${answer.perYear}) − 1`
                      : `(1 + ${rate.number}% ÷ 12)^(12 ÷ ${answer.perYear}) − 1`,
                  result: `${formatNumber(answer.rate * 100, 5, "en-CA")}%`,
                },
                ...(answer.payment === answer.monthlyPayment ||
                !frequency.startsWith("fast")
                  ? []
                  : [
                      {
                        label: "Accelerated payment",
                        sum: `${cadCents(answer.monthlyPayment)} a month ÷ ${frequency === "fastWeekly" ? 4 : 2}`,
                        result: cadCents(answer.payment),
                      },
                    ]),
                {
                  label: "Interest in the first payment",
                  sum: `${cad(answer.loan)} × ${formatNumber(answer.rate * 100, 5, "en-CA")}%`,
                  result: cadCents(answer.rows[0].interest),
                },
              ]}
            />
            <LoanTable
              rows={answer.rows}
              money={cad}
              filename="mortgage-schedule.csv"
              withExtra={Boolean(extra.number)}
              perYear={answer.perYear}
            />
          </div>
        )
      }
    />
  );
};

export default CanadaMortgageCalculator;
