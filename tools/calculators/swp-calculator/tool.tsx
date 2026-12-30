"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { CurrencySelect, useCurrency } from "@/components/tool/currency-select";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatPercent } from "@/lib/money";

import { describeMonths } from "../_kit/term";
import { amountFor, MAX_YEARS, runSwp } from "./logic";

const MODES = [
  { value: "time", label: "How long will it last?" },
  { value: "amount", label: "How much can I take?" },
] as const;

const AMOUNT = { exclusiveMin: true, max: 1e12 };
const FALL = -20;

/** Shows how long savings last with a monthly withdrawal, or how much can be taken for some years. */
const SwpCalculator = () => {
  const { currency, setCurrency, abroad, symbol, money, spoken } =
    useCurrency();
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("time");
  const { figure, clear } = useFigures(
    {
      amount: abroad ? "500,000" : "50,00,000",
      monthly: abroad ? "2,000" : "30,000",
      rate: abroad ? "5" : "8",
      raise: abroad ? "2.5" : "6",
      years: "25",
    },
    { raise: "0" },
  );
  const amount = figure("amount", AMOUNT);
  const monthly = figure("monthly", AMOUNT);
  const rate = figure("rate", { max: 50 });
  const raise = figure("raise", { max: 50 });
  const years = figure("years", { min: 1, max: MAX_YEARS, integer: true });

  /** Runs the plan once its figures are there. */
  const solve = () => {
    if (amount.number === undefined || rate.number === undefined || raise.error)
      return undefined;
    const base = {
      amount: amount.number,
      rate: rate.number,
      raise: raise.number ?? 0,
    };
    if (mode === "amount" && years.number === undefined) return undefined;
    const take =
      mode === "amount" ? amountFor(base, years.number ?? 1) : monthly.number;
    if (take === undefined) return undefined;
    const plan = { ...base, monthly: take };
    const length = mode === "amount" ? years.number : undefined;
    return {
      plan,
      run: runSwp(plan, length),
      bad: runSwp(plan, undefined, FALL),
    };
  };
  const answer = solve();
  const run = answer?.run;

  /** Says how long a run lasts. */
  const lasting = ({
    runsOut,
    months,
  }: {
    runsOut: boolean;
    months: number;
  }) => (runsOut ? describeMonths(months) : `More than ${MAX_YEARS} years`);

  const hero =
    answer &&
    run &&
    (mode === "time"
      ? {
          label: "Your money lasts",
          value: lasting(run),
          note: run.runsOut
            ? `The last full withdrawal is about ${money(run.rows[run.rows.length - 1].monthly)} a month.`
            : `After ${MAX_YEARS} years there is still ${money(run.balance)}.`,
        }
      : {
          label: "You can take each month",
          value: money(answer.plan.monthly),
          note: answer.plan.raise
            ? `In the first year, then ${answer.plan.raise}% more every year.`
            : "The same amount every month.",
        });
  const rows =
    answer && run
      ? [
          { label: "You take out in all", value: money(run.withdrawn) },
          {
            label: "First year's withdrawals",
            value: `${formatPercent(((answer.plan.monthly * 12) / answer.plan.amount) * 100, 1)} of the money`,
          },
        ]
      : [];
  const checks: Check[] = answer
    ? [
        {
          level: "advice",
          text: `If the first year brings a fall of ${-FALL}% instead, the money lasts ${lasting(answer.bad).toLowerCase()}.`,
        },
        ...(answer.plan.raise === 0
          ? [
              {
                level: "advice",
                text: "Without a yearly raise, the same amount buys less each year. Try 5% or 6%.",
              } as const,
            ]
          : []),
      ]
    : [];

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
              label="Money invested"
              prefix={symbol}
              hint={
                amount.number === undefined ? undefined : spoken(amount.number)
              }
              {...amount.props}
            />
            {mode === "time" ? (
              <NumberField
                label="Taken out each month"
                prefix={symbol}
                {...monthly.props}
              />
            ) : (
              <NumberField
                label="It should last"
                suffix="years"
                {...years.props}
              />
            )}
            <NumberField
              label="Expected return per year"
              suffix="%"
              hint="A guess, not a promise. Try a lower one too"
              {...rate.props}
            />
            <NumberField
              label="Raise the amount every year by"
              suffix="%"
              hint="To keep up with prices"
              {...raise.props}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        hero ? (
          <>
            <ResultHero {...hero} />
            <ResultRows rows={rows} />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                `${hero.label}: ${hero.value}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Fill in the figures to see the plan</ResultEmpty>
        )
      }
      working={
        run && (
          <FigureTable
            caption="Year by year"
            head={["Year", "Each month", "Taken out", "Growth", "Left"]}
            rows={run.rows.map((row) => [
              String(row.year),
              money(row.monthly),
              money(row.withdrawn),
              money(row.growth),
              money(row.balance),
            ])}
            note="Money is taken at the end of each month. Tax and exit loads are not included."
          />
        )
      }
    />
  );
};

export default SwpCalculator;
