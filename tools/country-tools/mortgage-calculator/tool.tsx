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
import { formatNumber, formatPercent } from "@/lib/money";

import { cents, dollars } from "../_kit/us";
import { LoanTable } from "../../calculators/_kit/loan-table";
import { describeMonths } from "../../calculators/_kit/term";
import { calculateMortgage, type PmiEnd } from "./logic";

const TERMS = [30, 25, 20, 15, 10].map((years) => ({
  value: String(years),
  label: `${years} years`,
}));

const DOWN_UNITS = [
  { value: "percent", label: "%" },
  { value: "dollars", label: "$" },
] as const;

const PMI_ENDS: readonly { value: PmiEnd; label: string }[] = [
  { value: "request", label: "At 80%, when I ask" },
  { value: "automatic", label: "At 78%, by itself" },
];

const EXAMPLE = {
  price: "400,000",
  percent: "10",
  dollars: "40,000",
  rate: "7",
  tax: "4,400",
  insurance: "2,400",
  hoa: "",
  pmi: "0.6",
  extra: "",
};

const MONEY = { max: 1e9 };

/** US mortgage calculator UI: principal, interest, tax, insurance, PMI and HOA in one monthly figure. */
const MortgageCalculator = () => {
  const { figure, clear } = useFigures(EXAMPLE, {}, "en-US");
  const [term, setTerm] = useState("30");
  const [unit, setUnit] =
    useState<(typeof DOWN_UNITS)[number]["value"]>("percent");
  const [pmiEnd, setPmiEnd] = useState<PmiEnd>("request");

  const price = figure("price", { ...MONEY, exclusiveMin: true });
  const down = figure(
    unit,
    unit === "percent"
      ? { max: 100, exclusiveMax: true }
      : { max: price.number, exclusiveMax: true },
  );
  const rate = figure("rate", { max: 30 });
  const tax = figure("tax", MONEY);
  const insurance = figure("insurance", MONEY);
  const hoa = figure("hoa", MONEY);
  const pmi = figure("pmi", { max: 10 });
  const extra = figure("extra", MONEY);

  const downAmount =
    unit === "percent"
      ? ((price.number ?? 0) * (down.number ?? 0)) / 100
      : (down.number ?? 0);
  const months = Number(term) * 12;
  const answer =
    price.number !== undefined &&
    rate.number !== undefined &&
    [down, tax, insurance, hoa, pmi, extra].every((item) => !item.error)
      ? calculateMortgage({
          price: price.number,
          down: downAmount,
          yearlyPercent: rate.number,
          months,
          propertyTax: tax.number ?? 0,
          insurance: insurance.number ?? 0,
          hoa: hoa.number ?? 0,
          pmiPercent: pmi.number ?? 0,
          pmiEnd,
          extra: extra.number ?? 0,
        })
      : undefined;

  const rows = answer
    ? [
        { label: "Principal and interest", value: cents(answer.payment) },
        ...(
          [
            ["Property tax", answer.tax],
            ["Home insurance", answer.insurance],
            ["Mortgage insurance (PMI)", answer.pmi],
            ["HOA fee", answer.hoa],
          ] as const
        )
          .filter(([, value]) => value > 0)
          .map(([label, value]) => ({ label, value: cents(value) })),
        { label: "Total per month", value: cents(answer.total), strong: true },
      ]
    : [];
  const overall = answer
    ? [
        { label: "Loan amount", value: dollars(answer.loan) },
        { label: "Total interest", value: dollars(answer.interest) },
        ...(answer.pmiTotal > 0
          ? [{ label: "Total PMI", value: dollars(answer.pmiTotal) }]
          : []),
        { label: "Paid off in", value: describeMonths(answer.rows.length) },
      ]
    : [];

  const checks: Check[] = [];
  if (answer && answer.pmiMonths > 0)
    checks.push({
      level: "advice",
      text: `PMI adds ${cents(answer.pmi)} a month for ${describeMonths(answer.pmiMonths)}. After that you pay ${cents(answer.total - answer.pmi)}.`,
    });
  if (answer && answer.monthsSaved > 0)
    checks.push({
      level: "good",
      text: `Paying ${cents(extra.number ?? 0)} extra each month saves ${dollars(answer.usualInterest - answer.interest)} in interest and ends the loan ${describeMonths(answer.monthsSaved)} sooner.`,
    });
  if (answer && answer.downPercent < 20 && !pmi.number)
    checks.push({
      level: "advice",
      text: "With less than 20% down, a conventional loan usually needs mortgage insurance. Enter a rate for it, or the payment looks too low.",
    });

  return (
    <CalculatorLayout
      inputs={
        <>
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
                    ? dollars(downAmount)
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
            <NumberField
              label="Interest rate"
              suffix="%"
              hint="The rate, not the APR"
              {...rate.props}
            />
            <SelectField
              label="Loan term"
              value={term}
              onChange={setTerm}
              options={TERMS}
            />
            <NumberField
              label="Property tax per year"
              prefix="$"
              hint="On the listing or the county's site"
              {...tax.props}
            />
            <NumberField
              label="Home insurance per year"
              prefix="$"
              {...insurance.props}
            />
            <NumberField
              label="HOA fee per month"
              prefix="$"
              hint="Optional"
              {...hoa.props}
            />
            <NumberField
              label="Extra payment per month"
              prefix="$"
              hint="Optional, goes to the loan itself"
              {...extra.props}
            />
            <NumberField
              label="PMI rate per year"
              suffix="%"
              hint="Of the loan. Ask your lender for yours"
              {...pmi.props}
            />
          </div>
          <FigureActions onClear={clear}>
            <SegmentedControl
              label="When PMI ends"
              options={PMI_ENDS}
              value={pmiEnd}
              onChange={setPmiEnd}
            />
          </FigureActions>
        </>
      }
      results={
        answer ? (
          <>
            <ResultHero
              label="Monthly payment"
              value={dollars(answer.total)}
              note={`${dollars(answer.loan)} over ${term} years at ${rate.number}%`}
            />
            <ResultRows rows={rows} />
            <ResultRows rows={overall} />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[...rows, ...overall]
                .map(({ label, value }) => `${label}: ${value}`)
                .join("\n")}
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
                  label: "Loan",
                  sum: `${dollars(price.number ?? 0)} − ${dollars(downAmount)} down`,
                  result: dollars(answer.loan),
                },
                {
                  label: "Interest in the first month",
                  sum: `${dollars(answer.loan)} × ${rate.number}% ÷ 12`,
                  result: cents(answer.rows[0].interest),
                },
                {
                  label: `Fixed payment that clears the loan in ${months} months`,
                  sum: rate.number
                    ? `${dollars(answer.loan)} × r ÷ (1 − (1 + r)^−${months}), r = ${formatNumber(rate.number / 1200, 6, "en-US")}`
                    : `${dollars(answer.loan)} ÷ ${months}`,
                  result: cents(answer.payment),
                },
                ...(answer.pmi > 0
                  ? [
                      {
                        label: "Mortgage insurance",
                        sum: `${dollars(answer.loan)} × ${pmi.number}% ÷ 12`,
                        result: cents(answer.pmi),
                      },
                    ]
                  : []),
              ]}
            />
            <LoanTable
              rows={answer.rows}
              money={dollars}
              filename="mortgage-schedule.csv"
              withExtra={Boolean(extra.number)}
            />
          </div>
        )
      }
    />
  );
};

export default MortgageCalculator;
