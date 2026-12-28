"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CurrencySelect, useCurrency } from "@/components/tool/currency-select";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { Select } from "@/components/ui/select";
import { formatNumber, formatPercent } from "@/lib/money";

import { describeMonths, readMonths, TermField, type Term } from "../_kit/term";
import { FREQUENCIES, growSavings, growth, MAX_MONTHS } from "./logic";

/** Compound and simple interest calculator with optional monthly additions. */
const CompoundInterestCalculator = () => {
  const { currency, setCurrency, abroad, symbol, money, spoken } =
    useCurrency();
  const [frequency, setFrequency] = useState("1");
  const [term, setTerm] = useState<Term>({ text: "10", unit: "years" });
  const { figure, clear } = useFigures(
    {
      principal: abroad ? "10,000" : "1,00,000",
      rate: abroad ? "5" : "8",
      addition: "0",
    },
    { addition: "0" },
  );
  const principal = figure("principal", { max: 1e12 });
  const rate = figure("rate", { max: 100 });
  const addition = figure("addition", { max: 1e12 });
  const length = readMonths(term, MAX_MONTHS);

  const perYear = Number(frequency);
  const added = addition.number ?? 0;
  const ready =
    principal.number !== undefined &&
    rate.number !== undefined &&
    length.months !== undefined &&
    !addition.error &&
    principal.number + added > 0;
  const input = {
    principal: principal.number ?? 0,
    rate: rate.number ?? 0,
    months: length.months ?? 1,
  };
  const { principal: start, rate: percent, months } = input;
  const answer = ready && growSavings(start, percent, months, perYear, added);
  const simple = ready && growSavings(start, percent, months, 0, added);
  const years = months / 12;
  const factor = growth(percent, perYear, years);
  const lump = start * factor;

  const rows = answer &&
    simple && [
      { label: "Money put in", value: money(answer.paidIn) },
      { label: "Interest earned", value: money(answer.interest), strong: true },
      ...(perYear > 0
        ? [
            {
              label: "Extra earned over simple interest",
              value: money(answer.balance - simple.balance),
            },
            {
              label: "Effective yearly rate",
              value: formatPercent((growth(percent, perYear, 1) - 1) * 100),
            },
          ]
        : []),
    ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Starting amount"
              prefix={symbol}
              hint={
                principal.number === undefined
                  ? undefined
                  : spoken(principal.number)
              }
              {...principal.props}
            />
            <NumberField
              label="Interest rate per year"
              suffix="%"
              {...rate.props}
            />
            <TermField
              label="Time"
              value={term}
              onChange={setTerm}
              error={length.error}
            />
            <Field id="compound-frequency" label="Interest is added">
              <Select
                id="compound-frequency"
                value={frequency}
                onChange={(event) => setFrequency(event.target.value)}
                className="h-10 w-full"
              >
                {FREQUENCIES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <NumberField
              label="Added every month"
              prefix={symbol}
              hint="Optional, paid in at the end of each month"
              {...addition.props}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              setTerm({ ...term, text: "" });
            }}
          />
        </>
      }
      results={
        answer && rows ? (
          <>
            <ResultHero
              label={`Balance after ${describeMonths(months)}`}
              value={money(answer.balance)}
              note={spoken(answer.balance)}
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `Balance after ${describeMonths(months)}: ${money(answer.balance)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter an amount, a rate and a time</ResultEmpty>
        )
      }
      working={
        answer && (
          <div className="space-y-6">
            <Working
              steps={[
                perYear === 0
                  ? {
                      label: "Growth factor, 1 + rate × years",
                      sum: `1 + ${formatNumber(percent / 100, 6)} × ${formatNumber(years, 4)}`,
                      result: formatNumber(factor, 6),
                    }
                  : {
                      label:
                        "Growth factor, (1 + rate ÷ times a year) ^ total times",
                      sum: `(1 + ${formatNumber(percent / 100, 6)} ÷ ${perYear}) ^ ${formatNumber(perYear * years)}`,
                      result: formatNumber(factor, 6),
                    },
                {
                  label: "Starting amount grows to",
                  sum: `${money(start)} × ${formatNumber(factor, 6)}`,
                  result: money(lump),
                },
                ...(added > 0
                  ? [
                      {
                        label:
                          "Monthly additions, each growing from its own date",
                        sum: `${months} × ${money(added)}, with interest`,
                        result: money(answer.balance - lump),
                      },
                    ]
                  : []),
                {
                  label: "Interest earned",
                  sum: `${money(answer.balance)} − ${money(answer.paidIn)}`,
                  result: money(answer.interest),
                },
              ]}
            />
            <FigureTable
              caption="Year by year"
              head={["Year", "Put in", "Interest so far", "Balance"]}
              rows={answer.rows.map((row) => [
                formatNumber(row.years),
                money(row.paidIn),
                money(row.interest),
                money(row.balance),
              ])}
            />
          </div>
        )
      }
    />
  );
};

export default CompoundInterestCalculator;
