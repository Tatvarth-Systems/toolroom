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
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { MAX_LOAN_MONTHS } from "../_kit/loan";
import { LoanTable } from "../_kit/loan-table";
import { describeMonths, readMonths, TermField, type Term } from "../_kit/term";
import { comparePrepayment, type Plan, type PrepaymentKind } from "./logic";

const KINDS: readonly { value: PrepaymentKind; label: string }[] = [
  { value: "once", label: "One time" },
  { value: "monthly", label: "Every month" },
  { value: "yearly", label: "Once a year" },
];

/** Shows how much interest and time extra loan payments save. */
const LoanPrepaymentCalculator = () => {
  const { currency, setCurrency, abroad, symbol, money, spoken } =
    useCurrency();
  const [kind, setKind] = useState<PrepaymentKind>("once");
  const [term, setTerm] = useState<Term>({ text: "15", unit: "years" });
  const { figure, clear } = useFigures(
    {
      balance: abroad ? "250,000" : "40,00,000",
      rate: abroad ? "6" : "8.5",
      extra: abroad ? "20,000" : "5,00,000",
      start: "1",
      fee: "0",
    },
    { start: "1", fee: "0" },
  );
  const balance = figure("balance", { exclusiveMin: true, max: 1e12 });
  const rate = figure("rate", { max: 100 });
  const extra = figure("extra", { exclusiveMin: true, max: 1e12 });
  const length = readMonths(term, MAX_LOAN_MONTHS);
  const start = figure("start", {
    min: 1,
    max: length.months ?? MAX_LOAN_MONTHS,
    integer: true,
  });
  const fee = figure("fee", { max: 100 });

  const answer =
    balance.number !== undefined &&
    rate.number !== undefined &&
    extra.number !== undefined &&
    length.months !== undefined &&
    start.number !== undefined &&
    !fee.error &&
    comparePrepayment({
      balance: balance.number,
      yearlyPercent: rate.number,
      monthsLeft: length.months,
      extra: extra.number,
      kind,
      startMonth: start.number,
      feePercent: fee.number ?? 0,
    });
  const lowerSaved =
    answer &&
    answer.lower &&
    answer.before.interest - answer.lower.interest - answer.lower.fees;

  /** Builds one line of the comparison table. */
  const line = (name: string, plan: Plan): string[] => [
    name,
    money(plan.payment),
    describeMonths(plan.rows.length),
    money(plan.interest),
  ];
  const summary = answer && [
    { label: "Your EMI now", value: money(answer.payment) },
    {
      label: "Interest without prepaying",
      value: money(answer.before.interest),
    },
    { label: "Interest with prepaying", value: money(answer.shorter.interest) },
    ...(answer.shorter.fees > 0
      ? [{ label: "Prepayment charges", value: money(answer.shorter.fees) }]
      : []),
    {
      label: "Loan ends sooner by",
      value: describeMonths(answer.monthsSaved),
      strong: true,
    },
    {
      label: "Total prepaid",
      value: money(
        answer.shorter.rows.reduce((total, row) => total + row.extra, 0),
      ),
    },
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Loan balance today"
              prefix={symbol}
              hint={
                balance.number === undefined
                  ? undefined
                  : spoken(balance.number)
              }
              {...balance.props}
            />
            <NumberField
              label="Interest rate per year"
              suffix="%"
              {...rate.props}
            />
            <TermField
              label="Time left on the loan"
              value={term}
              onChange={setTerm}
              error={length.error}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Extra payment</p>
            <SegmentedControl
              label="Extra payment"
              options={KINDS}
              value={kind}
              onChange={setKind}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <NumberField
              label={kind === "once" ? "Amount" : "Amount each time"}
              prefix={symbol}
              {...extra.props}
            />
            <NumberField
              label={
                kind === "once" ? "Pay it with EMI no." : "Start with EMI no."
              }
              hint="1 is your next EMI"
              {...start.props}
            />
            <NumberField
              label="Prepayment charge"
              suffix="%"
              hint="0 if there is none"
              {...fee.props}
            />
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
        answer && summary ? (
          <>
            <ResultHero
              label={answer.saved < 0 ? "Extra cost" : "You save"}
              value={money(Math.abs(answer.saved))}
              tone={answer.saved < 0 ? "bad" : "good"}
              note={
                answer.saved < 0
                  ? "The charge is more than the interest you save"
                  : `And finish in ${describeMonths(answer.shorter.rows.length)}, not ${describeMonths(answer.before.rows.length)}`
              }
            />
            <ResultRows rows={summary} />
            <CopyButton
              value={[
                `Saved: ${money(answer.saved)}`,
                ...summary.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Fill in your loan and the extra payment</ResultEmpty>
        )
      }
      working={
        answer && (
          <div className="space-y-6">
            <FigureTable
              caption="Compare your choices"
              head={["Plan", "EMI", "Time", "Interest"]}
              rows={[
                line("No prepayment", answer.before),
                line("Same EMI, end sooner", answer.shorter),
                ...(answer.lower
                  ? [line("Lower EMI, same end date", answer.lower)]
                  : []),
              ]}
              note={
                typeof lowerSaved === "number" &&
                `Lowering the EMI saves ${money(lowerSaved)}. Keeping it saves ${money(answer.saved)}.`
              }
            />
            <Working
              steps={[
                {
                  label: "Interest saved",
                  sum: `${money(answer.before.interest)} − ${money(answer.shorter.interest)}`,
                  result: money(
                    answer.before.interest - answer.shorter.interest,
                  ),
                },
                ...(answer.shorter.fees > 0
                  ? [
                      {
                        label: "Take off the prepayment charge",
                        sum: `${money(answer.before.interest - answer.shorter.interest)} − ${money(answer.shorter.fees)}`,
                        result: money(answer.saved),
                      },
                    ]
                  : []),
                {
                  label: "Time saved",
                  sum: `${answer.before.rows.length} − ${answer.shorter.rows.length} EMIs`,
                  result: describeMonths(answer.monthsSaved),
                },
              ]}
            />
            <LoanTable
              rows={answer.shorter.rows}
              money={money}
              filename="prepayment-schedule.csv"
              withExtra
            />
          </div>
        )
      }
    />
  );
};

export default LoanPrepaymentCalculator;
