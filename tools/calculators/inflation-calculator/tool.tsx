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

import { futureCost, realReturn, todaysWorth, yearsToDouble } from "./logic";

const MODES = [
  { value: "cost", label: "Future cost" },
  { value: "worth", label: "Future money today" },
  { value: "real", label: "Return after inflation" },
] as const;

/** Inflation calculator for future prices, buying power and real returns. */
const InflationCalculator = () => {
  const { currency, setCurrency, abroad, symbol, money, spoken } =
    useCurrency();
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("cost");
  const { figure, clear } = useFigures({
    amount: abroad ? "10,000" : "1,00,000",
    inflation: abroad ? "3" : "6",
    years: "10",
    earned: abroad ? "5" : "7",
  });
  const amount = figure("amount", { exclusiveMin: true, max: 1e12 });
  const inflation = figure("inflation", { min: -20, max: 100 });
  const years = figure("years", { min: 1, max: 100, integer: true });
  const earned = figure("earned", { min: -99, max: 1000 });

  const percent = inflation.number;
  const length = years.number;
  const base = amount.number;
  const convert = mode === "worth" ? todaysWorth : futureCost;
  const priced =
    mode !== "real" &&
    percent !== undefined &&
    length !== undefined &&
    base !== undefined
      ? { value: convert(base, percent, length), percent, length, base }
      : undefined;
  const real =
    mode === "real" && percent !== undefined && earned.number !== undefined
      ? {
          value: realReturn(earned.number, percent),
          percent,
          earned: earned.number,
        }
      : undefined;
  const factor = priced ? futureCost(1, priced.percent, priced.length) : 1;
  const span =
    priced && `${priced.length} ${priced.length === 1 ? "year" : "years"}`;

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
            {mode === "real" ? (
              <NumberField
                label="Return you earn per year"
                suffix="%"
                hint="After tax gives the truest answer"
                allowNegative
                {...earned.props}
              />
            ) : (
              <NumberField
                label={mode === "cost" ? "Price today" : "Amount in the future"}
                prefix={symbol}
                hint={
                  amount.number === undefined
                    ? undefined
                    : spoken(amount.number)
                }
                {...amount.props}
              />
            )}
            <NumberField
              label="Inflation per year"
              suffix="%"
              hint="School and hospital costs often rise faster"
              allowNegative
              {...inflation.props}
            />
            {mode !== "real" && (
              <>
                <NumberField label="Time" suffix="years" {...years.props} />
                <CurrencySelect value={currency} onChange={setCurrency} />
              </>
            )}
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        priced ? (
          <>
            <ResultHero
              label={
                mode === "cost"
                  ? `Cost after ${span}`
                  : `${money(priced.base)} in ${span} buys what this buys today`
              }
              value={money(priced.value)}
              note={spoken(priced.value)}
            />
            <ResultRows
              rows={[
                {
                  label:
                    mode === "cost" ? "Price rises by" : "Buying power lost",
                  value: money(Math.abs(priced.value - priced.base)),
                  strong: true,
                },
                {
                  label: "As a percentage",
                  value: formatPercent(
                    Math.abs(priced.value / priced.base - 1) * 100,
                  ),
                },
                ...(priced.percent > 0
                  ? [
                      {
                        label: "Prices double in",
                        value: `${formatNumber(yearsToDouble(priced.percent), 1)} years`,
                      },
                    ]
                  : []),
              ]}
            />
            <CopyButton value={money(priced.value)} label="Copy answer" />
          </>
        ) : real ? (
          <>
            <ResultHero
              label="Real return per year"
              value={formatPercent(real.value)}
              tone={real.value < 0 ? "bad" : "good"}
              note={
                real.value < 0
                  ? "Your money buys a little less each year"
                  : "This is how much more your money buys each year"
              }
            />
            <CopyButton value={formatPercent(real.value)} label="Copy answer" />
          </>
        ) : (
          <ResultEmpty>Fill in the figures to see the answer</ResultEmpty>
        )
      }
      working={
        priced ? (
          <div className="space-y-6">
            <Working
              steps={[
                {
                  label: "How much prices grow",
                  sum: `(1 + ${formatNumber(priced.percent / 100, 4)}) ^ ${priced.length}`,
                  result: formatNumber(factor, 4),
                },
                {
                  label:
                    mode === "cost"
                      ? "Multiply today's price"
                      : "Divide the future amount",
                  sum: `${money(priced.base)} ${mode === "cost" ? "×" : "÷"} ${formatNumber(factor, 4)}`,
                  result: money(priced.value),
                },
              ]}
            />
            <FigureTable
              caption="Year by year"
              head={["Year", mode === "cost" ? "Cost" : "Worth today"]}
              rows={Array.from({ length: priced.length }, (_, index) => [
                String(index + 1),
                money(convert(priced.base, priced.percent, index + 1)),
              ])}
            />
          </div>
        ) : (
          real && (
            <Working
              steps={[
                {
                  label: "Divide growth by inflation, then take away 1",
                  sum: `${formatNumber(1 + real.earned / 100, 4)} ÷ ${formatNumber(1 + real.percent / 100, 4)} − 1`,
                  result: formatPercent(real.value),
                },
              ]}
            />
          )
        )
      }
    />
  );
};

export default InflationCalculator;
