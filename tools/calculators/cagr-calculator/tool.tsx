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
import { formatNumber, formatPercent, roundTo } from "@/lib/money";

import { describeMonths, readMonths, TermField, type Term } from "../_kit/term";
import { investmentReturn, valueAfter, yearsToReach } from "./logic";

const MODES = [
  { value: "return", label: "Find return" },
  { value: "value", label: "Find end value" },
  { value: "time", label: "Find time" },
] as const;

const AMOUNT = { exclusiveMin: true, max: 1e13 };

type Answer = {
  hero: { label: string; value: string; note?: string; tone?: "good" | "bad" };
  rows: { label: string; value: string; strong?: boolean }[];
  steps: { label: string; sum: string; result: string }[];
};

/** CAGR and ROI calculator that also projects a value forward or finds the time to a target. */
const CagrCalculator = () => {
  const { currency, setCurrency, abroad, symbol, money, spoken } =
    useCurrency();
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("return");
  const [term, setTerm] = useState<Term>({ text: "7", unit: "years" });
  const { figure, clear } = useFigures(
    {
      start: abroad ? "10,000" : "1,00,000",
      end: abroad ? "25,000" : "2,50,000",
      rate: "12",
      income: "0",
      costs: "0",
    },
    { income: "0", costs: "0" },
  );
  const start = figure("start", AMOUNT);
  const end = figure("end", mode === "return" ? { max: 1e13 } : AMOUNT);
  const rate = figure("rate", { min: -99, max: 1000 });
  const income = figure("income", { max: 1e13 });
  const costs = figure("costs", { max: 1e13 });
  const length = readMonths(term, 1200);

  /** Works out the total and yearly return. */
  const findReturn = (from: number, to: number, months: number): Answer => {
    const years = months / 12;
    const result = investmentReturn(
      from,
      to,
      years,
      income.number,
      costs.number,
    );
    const ratio = result.gotBack / result.putIn;
    return {
      hero: {
        label: "CAGR (return per year)",
        value: formatPercent(result.yearly),
        note: `Over ${describeMonths(months)}`,
        tone: result.gain < 0 ? "bad" : "good",
      },
      rows: [
        {
          label: "ROI (total return)",
          value: formatPercent(result.roi),
          strong: true,
        },
        {
          label: result.gain < 0 ? "Loss" : "Gain",
          value: money(Math.abs(result.gain)),
        },
        { label: "Money grew to", value: `${formatNumber(ratio)} times` },
      ],
      steps: [
        ...(income.number || costs.number
          ? [
              {
                label: "Everything put in",
                sum: `${money(from)} + ${money(costs.number ?? 0)} costs`,
                result: money(result.putIn),
              },
              {
                label: "Everything got back",
                sum: `${money(to)} + ${money(income.number ?? 0)} income`,
                result: money(result.gotBack),
              },
            ]
          : []),
        {
          label: "Divide what came back by what went in",
          sum: `${money(result.gotBack)} ÷ ${money(result.putIn)}`,
          result: formatNumber(ratio, 4),
        },
        {
          label: "ROI: take away 1",
          sum: `${formatNumber(ratio, 4)} − 1`,
          result: formatPercent(result.roi),
        },
        {
          label: "CAGR: take the yearly root, then take away 1",
          sum: `${formatNumber(ratio, 4)} ^ (1 ÷ ${formatNumber(years)}) − 1`,
          result: formatPercent(result.yearly),
        },
      ],
    };
  };

  /** Projects a value forward at a steady rate. */
  const findValue = (from: number, percent: number, months: number): Answer => {
    const years = months / 12;
    const value = valueAfter(from, percent, years);
    return {
      hero: {
        label: `Value after ${describeMonths(months)}`,
        value: money(value),
        note: spoken(value),
      },
      rows: [
        {
          label: value < from ? "Loss" : "Gain",
          value: money(Math.abs(value - from)),
          strong: true,
        },
        {
          label: "Total return",
          value: formatPercent((value / from - 1) * 100),
        },
      ],
      steps: [
        {
          label: "Growth factor",
          sum: `(1 + ${formatNumber(percent / 100, 4)}) ^ ${formatNumber(years)}`,
          result: formatNumber(value / from, 4),
        },
        {
          label: "Multiply the starting value",
          sum: `${money(from)} × ${formatNumber(value / from, 4)}`,
          result: money(value),
        },
      ],
    };
  };

  /** Finds how long a target takes; undefined when the rate never gets there. */
  const findTime = (
    from: number,
    to: number,
    percent: number,
  ): Answer | undefined => {
    const years = yearsToReach(from, to, percent);
    return years === undefined
      ? undefined
      : {
          hero: {
            label: "Time needed",
            value: `${formatNumber(roundTo(years, 1), 1)} years`,
            note: `About ${describeMonths(Math.ceil(roundTo(years * 12, 6)))}`,
          },
          rows: [
            {
              label: "Money grows to",
              value: `${formatNumber(to / from)} times`,
            },
          ],
          steps: [
            {
              label: "Divide the target by the start",
              sum: `${money(to)} ÷ ${money(from)}`,
              result: formatNumber(to / from, 4),
            },
            {
              label: "Divide the logs",
              sum: `log(${formatNumber(to / from, 4)}) ÷ log(${formatNumber(1 + percent / 100, 4)})`,
              result: `${formatNumber(years)} years`,
            },
          ],
        };
  };

  /** Answers the chosen question, or says why it has no answer. */
  const solve = (): { answer?: Answer; error?: string } => {
    if (start.number === undefined) return {};
    if (mode === "return")
      return end.number === undefined ||
        length.months === undefined ||
        income.error ||
        costs.error
        ? {}
        : { answer: findReturn(start.number, end.number, length.months) };
    if (rate.number === undefined) return {};
    if (mode === "value")
      return length.months === undefined
        ? {}
        : { answer: findValue(start.number, rate.number, length.months) };
    if (end.number === undefined) return {};
    const answer = findTime(start.number, end.number, rate.number);
    return answer
      ? { answer }
      : { error: "This rate never reaches that value" };
  };
  const { answer, error } = solve();

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What do you want to find?"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Starting value"
              prefix={symbol}
              {...start.props}
            />
            {mode !== "value" && (
              <NumberField
                label={mode === "time" ? "Target value" : "End value"}
                prefix={symbol}
                {...end.props}
              />
            )}
            {mode !== "return" && (
              <NumberField
                label="Growth per year"
                suffix="%"
                allowNegative
                {...rate.props}
              />
            )}
            {mode !== "time" && (
              <TermField
                label="Time held"
                value={term}
                onChange={setTerm}
                error={length.error}
              />
            )}
            {mode === "return" && (
              <>
                <NumberField
                  label="Income along the way"
                  prefix={symbol}
                  hint="Rent or dividends, if any"
                  {...income.props}
                />
                <NumberField
                  label="Costs"
                  prefix={symbol}
                  hint="Fees, repairs, brokerage"
                  {...costs.props}
                />
              </>
            )}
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
        answer ? (
          <>
            <ResultHero {...answer.hero} />
            <ResultRows rows={answer.rows} />
            <CopyButton
              value={[answer.hero, ...answer.rows]
                .map(({ label, value }) => `${label}: ${value}`)
                .join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {error ?? "Fill in the figures to see the answer"}
          </ResultEmpty>
        )
      }
      working={answer && <Working steps={answer.steps} />}
    />
  );
};

export default CagrCalculator;
