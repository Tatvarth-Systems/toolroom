"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CurrencySelect, useCurrency } from "@/components/tool/currency-select";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber, formatPercent } from "@/lib/money";

import { MAX_LOAN_MONTHS } from "../_kit/loan";
import { LoanTable } from "../_kit/loan-table";
import { describeMonths, readMonths, TermField, type Term } from "../_kit/term";
import {
  findAmount,
  findFlatPayment,
  findMonths,
  findPayment,
  type LoanAnswer,
} from "./logic";

const MODES = [
  { value: "payment", label: "Find EMI" },
  { value: "amount", label: "Find loan amount" },
  { value: "term", label: "Find time" },
] as const;

const KINDS = [
  { value: "reducing", label: "Reducing balance" },
  { value: "flat", label: "Flat rate" },
] as const;

const AMOUNT = { exclusiveMin: true, max: 1e12 };

/** EMI calculator that also works backwards to the loan amount or the time needed. */
const EmiCalculator = () => {
  const { currency, setCurrency, abroad, symbol, money, spoken } =
    useCurrency();
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("payment");
  const [kind, setKind] = useState<(typeof KINDS)[number]["value"]>("reducing");
  const [term, setTerm] = useState<Term>({ text: "20", unit: "years" });
  const { figure, clear } = useFigures({
    amount: abroad ? "300,000" : "50,00,000",
    rate: abroad ? "6" : "8.5",
    emi: abroad ? "2,000" : "50,000",
  });
  const amount = figure("amount", AMOUNT);
  const rate = figure("rate", { max: 100 });
  const emi = figure("emi", AMOUNT);
  const length = readMonths(term, MAX_LOAN_MONTHS);
  const flat = mode === "payment" && kind === "flat";

  /** Works out the answer for the chosen question once its figures are filled in. */
  const solve = (): { answer?: LoanAnswer; error?: string } => {
    if (rate.number === undefined) return {};
    if (mode === "term")
      return amount.number !== undefined && emi.number !== undefined
        ? findMonths(amount.number, rate.number, emi.number)
        : {};
    if (length.months === undefined) return {};
    if (mode === "amount")
      return emi.number !== undefined
        ? { answer: findAmount(emi.number, rate.number, length.months) }
        : {};
    return amount.number !== undefined
      ? {
          answer: (flat ? findFlatPayment : findPayment)(
            amount.number,
            rate.number,
            length.months,
          ),
        }
      : {};
  };
  const { answer, error } = solve();
  const months = answer?.rows.length ?? 0;
  const paid = answer ? answer.amount + answer.interest : 0;
  const factor = answer ? (1 + answer.rate) ** months : 1;

  const hero =
    answer &&
    {
      payment: {
        label: "Monthly EMI",
        value: money(answer.payment),
        note: `For ${describeMonths(months)}`,
      },
      amount: {
        label: "Loan you can take",
        value: money(answer.amount),
        note: spoken(answer.amount),
      },
      term: {
        label: "Time to clear the loan",
        value: describeMonths(months),
        note: `${months} payments; the last one is ${money(answer.rows[months - 1].paid)}`,
      },
    }[mode];
  const rows = answer && [
    { label: "Loan amount", value: money(answer.amount) },
    { label: "Total interest", value: money(answer.interest) },
    { label: "Total you pay", value: money(paid), strong: true },
    {
      label: "Interest as a share of all you pay",
      value: formatPercent((answer.interest / paid) * 100, 1),
    },
    ...(flat
      ? [
          {
            label: "Same as a reducing rate of",
            value: formatPercent(answer.rate * 1200),
            strong: true,
          },
        ]
      : []),
  ];

  /** Lists the steps behind the answer. */
  const steps = (found: LoanAnswer) => {
    const totals = {
      label: "Add up the interest",
      sum: `${money(paid)} paid − ${money(found.amount)} borrowed`,
      result: money(found.interest),
    };
    if (flat)
      return [
        {
          label: "Interest on the full amount for the whole term",
          sum: `${money(found.amount)} × ${rate.number}% × ${formatNumber(months / 12)} years`,
          result: money(found.interest),
        },
        {
          label: "Add the loan and divide by the months",
          sum: `(${money(found.amount)} + ${money(found.interest)}) ÷ ${months}`,
          result: money(found.payment),
        },
      ];
    const monthly = {
      label: "Monthly interest rate",
      sum: `${rate.number}% ÷ 12`,
      result: formatPercent(found.rate * 100, 4),
    };
    if (mode === "term")
      return [
        monthly,
        {
          label: "Interest in the first month",
          sum: `${money(found.amount)} × ${formatPercent(found.rate * 100, 4)}`,
          result: money(found.rows[0].interest),
        },
        {
          label: "The rest of the first EMI cuts the loan",
          sum: `${money(found.payment)} − ${money(found.rows[0].interest)}`,
          result: money(found.rows[0].principal),
        },
        {
          label: "Repeat until nothing is left",
          sum: "Count the payments",
          result: String(months),
        },
        totals,
      ];
    if (found.rate === 0)
      return [
        mode === "amount"
          ? {
              label: "No interest, so multiply by the months",
              sum: `${money(found.payment)} × ${months}`,
              result: money(found.amount),
            }
          : {
              label: "No interest, so divide by the months",
              sum: `${money(found.amount)} ÷ ${months}`,
              result: money(found.payment),
            },
      ];
    const growth = formatNumber(factor, 4);
    return [
      monthly,
      {
        label: "Growth factor",
        sum: `(1 + ${formatNumber(found.rate, 6)}) ^ ${months}`,
        result: growth,
      },
      mode === "amount"
        ? {
            label: "Loan = EMI × (factor − 1) ÷ (rate × factor)",
            sum: `${money(found.payment)} × ${formatNumber(factor - 1, 4)} ÷ (${formatNumber(found.rate, 6)} × ${growth})`,
            result: money(found.amount),
          }
        : {
            label: "EMI = loan × rate × factor ÷ (factor − 1)",
            sum: `${money(found.amount)} × ${formatNumber(found.rate, 6)} × ${growth} ÷ ${formatNumber(factor - 1, 4)}`,
            result: money(found.payment),
          },
      totals,
    ];
  };

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What do you want to find?"
            options={MODES}
            value={mode}
            onChange={setMode}
            className="grid w-full sm:inline-flex sm:w-auto"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {mode !== "amount" && (
              <NumberField
                label="Loan amount"
                prefix={symbol}
                hint={
                  amount.number === undefined
                    ? undefined
                    : spoken(amount.number)
                }
                {...amount.props}
              />
            )}
            {mode !== "payment" && (
              <NumberField
                label="EMI you can pay"
                prefix={symbol}
                {...emi.props}
              />
            )}
            <NumberField
              label="Interest rate per year"
              suffix="%"
              {...rate.props}
            />
            {mode !== "term" && (
              <TermField
                label="Loan term"
                value={term}
                onChange={setTerm}
                error={length.error}
              />
            )}
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions
            onClear={() => {
              clear();
              setTerm({ ...term, text: "" });
            }}
          >
            {mode === "payment" && (
              <SegmentedControl
                label="How interest is charged"
                options={KINDS}
                value={kind}
                onChange={setKind}
              />
            )}
          </FigureActions>
        </>
      }
      results={
        answer && hero && rows ? (
          <>
            <ResultHero {...hero} />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `${hero.label}: ${hero.value}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {error ?? "Fill in the loan details to see the answer"}
          </ResultEmpty>
        )
      }
      working={
        answer && (
          <div className="space-y-6">
            <Working steps={steps(answer)} />
            <LoanTable
              rows={answer.rows}
              money={money}
              filename="emi-schedule.csv"
            />
          </div>
        )
      }
    />
  );
};

export default EmiCalculator;
