"use client";

import { useState } from "react";
import { Eraser } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { Working } from "@/components/tool/working";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import {
  formatMoney,
  formatNumber,
  formatPercent,
  readNumber,
} from "@/lib/money";

import { BreakEvenChart } from "./chart";
import { calculateBreakEven, niceCeil } from "./logic";

const EXAMPLE = {
  fixedCosts: "90,000",
  price: "120",
  variableCost: "45",
  targetProfit: "30,000",
  workingDays: "26",
};
const BLANK = {
  fixedCosts: "",
  price: "",
  variableCost: "",
  targetProfit: "",
  workingDays: "26",
};

/** Break-even calculator UI: monthly and daily sales targets with a live cost and sales chart. */
const BreakEvenCalculator = () => {
  const [fields, setFields] = useState(EXAMPLE);
  /** Sales level picked on the chart; undefined follows the target until the visitor moves it. */
  const [picked, setPicked] = useState<number>();

  /** Returns a change handler for one field, resetting the chart marker. */
  const set = (key: keyof typeof fields) => (value: string) => {
    setFields((current) => ({ ...current, [key]: value }));
    setPicked(undefined);
  };

  const fixedCosts = readNumber(fields.fixedCosts);
  const price = readNumber(fields.price, { exclusiveMin: true });
  const variableCost = readNumber(fields.variableCost);
  const targetProfit = readNumber(fields.targetProfit);
  const workingDays = readNumber(fields.workingDays, { min: 1, max: 31 });

  const ready =
    fixedCosts.value !== undefined &&
    price.value !== undefined &&
    variableCost.value !== undefined &&
    !targetProfit.error &&
    !workingDays.error;
  const input = {
    fixedCosts: fixedCosts.value ?? 0,
    price: price.value ?? 0,
    variableCost: variableCost.value ?? 0,
    targetProfit: targetProfit.value ?? 0,
    workingDays: workingDays.value ?? 26,
  };
  const result = ready ? calculateBreakEven(input) : undefined;
  const maxUnits = result
    ? niceCeil(Math.max(result.units * 1.6, result.targetUnits * 1.2, 10))
    : 0;

  const summary =
    result &&
    [
      `Break-even: ${formatNumber(result.units)} units a month`,
      `Break-even sales: ${formatMoney(result.revenue)}`,
      `Per working day: ${formatNumber(result.unitsPerDay)} units`,
      `Contribution per unit: ${formatMoney(result.contribution)}`,
      ...(input.targetProfit > 0
        ? [
            `For ${formatMoney(input.targetProfit)} profit: ${formatNumber(result.targetUnits)} units a month`,
          ]
        : []),
    ].join("\n");

  return (
    <div className="space-y-8">
      <CalculatorLayout
        inputs={
          <>
            <NumberField
              label="Fixed costs per month"
              prefix="₹"
              value={fields.fixedCosts}
              onChange={set("fixedCosts")}
              error={fixedCosts.error}
              hint="Rent, salaries, internet, EMIs: what you pay even with no sales"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                label="Selling price per unit"
                prefix="₹"
                value={fields.price}
                onChange={set("price")}
                error={price.error}
                hint="Average, before GST"
              />
              <NumberField
                label="Cost per unit sold"
                prefix="₹"
                value={fields.variableCost}
                onChange={set("variableCost")}
                error={variableCost.error}
                hint="Stock, packing, delivery, payment fees"
              />
              <NumberField
                label="Profit you want per month"
                prefix="₹"
                value={fields.targetProfit}
                onChange={set("targetProfit")}
                error={targetProfit.error}
                hint="Optional"
              />
              <NumberField
                label="Days open per month"
                suffix="days"
                value={fields.workingDays}
                onChange={set("workingDays")}
                error={workingDays.error}
                hint="For the daily target"
              />
            </div>
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFields(BLANK);
                  setPicked(undefined);
                }}
              >
                <Eraser aria-hidden="true" />
                Clear figures
              </Button>
            </div>
          </>
        }
        results={
          result ? (
            <>
              <ResultHero
                label="You break even at"
                value={`${formatNumber(result.units)} units`}
                note={
                  <>
                    a month, or about{" "}
                    <strong>{formatNumber(result.unitsPerDay)} a day</strong>
                  </>
                }
              />
              <ResultRows
                rows={[
                  {
                    label: "Sales at break-even",
                    value: formatMoney(result.revenue),
                  },
                  {
                    label: "Contribution margin",
                    value: formatPercent(result.contributionMargin),
                  },
                  ...(input.targetProfit > 0
                    ? [
                        {
                          label: `Units for ${formatMoney(input.targetProfit)} profit`,
                          value: formatNumber(result.targetUnits),
                          strong: true,
                        },
                        {
                          label: "Sales for that profit",
                          value: formatMoney(result.targetRevenue),
                        },
                      ]
                    : []),
                ]}
              />
              <CopyButton value={summary ?? ""} label="Copy results" />
            </>
          ) : ready ? (
            <ResultHero
              label="At these figures"
              value="You can't break even"
              tone="bad"
              note={`Each unit costs ${formatMoney(input.variableCost)} and sells for ${formatMoney(input.price)}, so a sale leaves nothing towards your fixed costs. Raise the price or lower the cost per unit.`}
            />
          ) : (
            <ResultEmpty>
              Enter your costs and price to see your target
            </ResultEmpty>
          )
        }
        working={
          result && (
            <Working
              steps={[
                {
                  label: "What each sale contributes",
                  sum: `${formatMoney(input.price)} − ${formatMoney(input.variableCost)}`,
                  result: formatMoney(result.contribution),
                },
                {
                  label: "Units to cover fixed costs, rounded up",
                  sum: `${formatMoney(input.fixedCosts)} ÷ ${formatMoney(result.contribution)}`,
                  result: formatNumber(result.units),
                },
                ...(input.targetProfit > 0
                  ? [
                      {
                        label: "Units to earn your profit too, rounded up",
                        sum: `(${formatMoney(input.fixedCosts)} + ${formatMoney(input.targetProfit)}) ÷ ${formatMoney(result.contribution)}`,
                        result: formatNumber(result.targetUnits),
                      },
                    ]
                  : []),
              ]}
            />
          )
        }
      />
      {result && (
        <BreakEvenChart
          fixedCosts={input.fixedCosts}
          price={input.price}
          variableCost={input.variableCost}
          breakEvenUnits={result.units}
          maxUnits={maxUnits}
          units={Math.min(picked ?? result.targetUnits, maxUnits)}
          onUnitsChange={setPicked}
        />
      )}
    </div>
  );
};

export default BreakEvenCalculator;
