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
import { formatNumber, formatPercent } from "@/lib/money";

import { growSip, inTodaysMoney, MAX_YEARS, sipForGoal } from "./logic";

const MODES = [
  { value: "grow", label: "I know the SIP" },
  { value: "goal", label: "I have a goal" },
] as const;

const AMOUNT = { exclusiveMin: true, max: 1e12 };

/** SIP calculator with a yearly step-up, a goal mode and the value in today's money. */
const SipCalculator = () => {
  const { currency, setCurrency, abroad, symbol, money, spoken } =
    useCurrency();
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("grow");
  const { figure, clear } = useFigures(
    {
      monthly: abroad ? "300" : "5,000",
      goal: abroad ? "500,000" : "1,00,00,000",
      rate: abroad ? "7" : "12",
      years: "15",
      stepUp: "0",
      inflation: abroad ? "3" : "6",
    },
    { stepUp: "0", inflation: abroad ? "3" : "6" },
  );
  const monthly = figure("monthly", AMOUNT);
  const goal = figure("goal", AMOUNT);
  const rate = figure("rate", { max: 50 });
  const years = figure("years", { min: 1, max: MAX_YEARS, integer: true });
  const stepUp = figure("stepUp", { max: 100 });
  const inflation = figure("inflation", { max: 50 });

  /** Finds the first monthly amount, typed or worked back from the goal. */
  const firstAmount = (percent: number, length: number): number | undefined =>
    mode === "grow"
      ? monthly.number
      : goal.number === undefined
        ? undefined
        : sipForGoal(goal.number, percent, length, stepUp.number ?? 0);

  /** Runs the plan once every figure it needs is there. */
  const solve = () => {
    if (rate.number === undefined || years.number === undefined || stepUp.error)
      return undefined;
    const amount = firstAmount(rate.number, years.number);
    return amount === undefined
      ? undefined
      : {
          ...growSip(amount, rate.number, years.number, stepUp.number ?? 0),
          amount,
          percent: rate.number,
          length: years.number,
        };
  };
  const answer = solve();
  const raise = stepUp.number ?? 0;

  const rows = answer && [
    ...(mode === "goal"
      ? [{ label: "Value at the end", value: money(answer.value) }]
      : []),
    { label: "You invest", value: money(answer.invested) },
    { label: "Estimated growth", value: money(answer.gain), strong: true },
    {
      label: "Growth as a share of the total",
      value: formatPercent((answer.gain / answer.value) * 100, 1),
    },
    ...(raise > 0
      ? [
          {
            label: `Monthly SIP in year ${answer.length}`,
            value: money(answer.rows[answer.rows.length - 1].monthly),
          },
        ]
      : []),
    ...(inflation.number
      ? [
          {
            label: `Worth in today's money at ${inflation.number}% inflation`,
            value: money(
              inTodaysMoney(answer.value, inflation.number, answer.length),
            ),
          },
        ]
      : []),
  ];
  const hero =
    answer &&
    (mode === "grow"
      ? {
          label: `Estimated value after ${answer.length} ${answer.length === 1 ? "year" : "years"}`,
          value: money(answer.value),
          note: spoken(answer.value),
        }
      : {
          label:
            raise > 0 ? "Start with a monthly SIP of" : "Monthly SIP you need",
          value: money(answer.amount),
          note:
            raise > 0
              ? `Raised by ${formatNumber(raise)}% every year`
              : undefined,
        });

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What do you know?"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {mode === "grow" ? (
              <NumberField
                label="Monthly SIP"
                prefix={symbol}
                {...monthly.props}
              />
            ) : (
              <NumberField
                label="Goal amount"
                prefix={symbol}
                hint={
                  goal.number === undefined ? undefined : spoken(goal.number)
                }
                {...goal.props}
              />
            )}
            <NumberField
              label="Expected return per year"
              suffix="%"
              hint="A guess, not a promise. Try a lower one too."
              {...rate.props}
            />
            <NumberField label="Time" suffix="years" {...years.props} />
            <NumberField
              label="Raise the SIP every year by"
              suffix="%"
              hint="0 keeps it the same"
              {...stepUp.props}
            />
            <NumberField
              label="Inflation"
              suffix="%"
              hint="To show the result in today's money"
              {...inflation.props}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        answer && rows && hero ? (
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
          <ResultEmpty>Fill in the figures to see the estimate</ResultEmpty>
        )
      }
      working={
        answer && (
          <div className="space-y-6">
            <Working
              steps={[
                {
                  label: "Monthly return",
                  sum: `${answer.percent}% ÷ 12`,
                  result: formatPercent(answer.percent / 12, 4),
                },
                ...(mode === "goal"
                  ? [
                      {
                        label: `What ${symbol}1 a month grows to`,
                        sum: `${answer.length * 12} instalments with growth`,
                        result: money(answer.value / answer.amount),
                      },
                      {
                        label: "Divide the goal by that",
                        sum: `${money(answer.value)} ÷ ${money(answer.value / answer.amount)}`,
                        result: money(answer.amount),
                      },
                    ]
                  : []),
                {
                  label: "Money you put in",
                  sum:
                    raise > 0
                      ? `${answer.length * 12} instalments, rising ${formatNumber(raise)}% a year`
                      : `${money(answer.amount)} × ${answer.length * 12}`,
                  result: money(answer.invested),
                },
                {
                  label: "Growth",
                  sum: `${money(answer.value)} − ${money(answer.invested)}`,
                  result: money(answer.gain),
                },
              ]}
            />
            <FigureTable
              caption="Year by year"
              head={["Year", "Monthly SIP", "Invested so far", "Value"]}
              rows={answer.rows.map((row) => [
                String(row.year),
                money(row.monthly),
                money(row.invested),
                money(row.value),
              ])}
            />
          </div>
        )
      }
    />
  );
};

export default SipCalculator;
