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
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import {
  overtimePay,
  RULES,
  splitCalifornia,
  splitWeekly,
  type Rule,
} from "./logic";

const DAYS = [
  "Day 1",
  "Day 2",
  "Day 3",
  "Day 4",
  "Day 5",
  "Day 6",
  "Day 7",
] as const;

/** Writes hours, such as "7.5 hours". */
const hoursText = (value: number): string =>
  `${formatNumber(value)} ${value === 1 ? "hour" : "hours"}`;

/** Works out one week's overtime pay under a chosen rule. */
const OvertimePayCalculator = () => {
  const { currency, setCurrency, home, abroad, symbol, exact } = useCurrency();
  const [chosenRule, setRule] = useState<Rule>();
  const rule = chosenRule ?? (home === "USD" ? "federal" : "own");
  const usual = { limit: abroad ? "40" : "48", rate: abroad ? "1.5" : "2" };
  const { figure, clear } = useFigures(
    {
      hourly: abroad ? "24" : "200",
      "Day 1": "9",
      "Day 2": "9",
      "Day 3": "10",
      "Day 4": "8",
      "Day 5": "11",
      "Day 6": abroad ? "" : "8",
      "Day 7": "",
      bonus: "0",
      ...usual,
    },
    { bonus: "0", ...usual },
  );
  const hourly = figure("hourly", { exclusiveMin: true, max: 1e9 });
  const days = DAYS.map((name) => figure(name, { max: 24 }));
  const limit = figure("limit", { max: 168 });
  const rate = figure("rate", { min: 1, max: 10 });
  const bonus = figure("bonus", { max: 1e10 });

  const worked = days.map(({ number }) => number ?? 0);
  const total = worked.reduce((sum, hours) => sum + hours, 0);
  const own = rule === "own";
  const california = rule === "california";
  const ready =
    hourly.number !== undefined &&
    total > 0 &&
    days.every(({ error }) => !error) &&
    (california || !bonus.error) &&
    (!own || (limit.number !== undefined && rate.number !== undefined));
  const multiplier = own ? (rate.number ?? 1.5) : 1.5;
  const split = california
    ? splitCalifornia(worked)
    : splitWeekly(worked, own ? (limit.number ?? 40) : 40);
  const wage = hourly.number ?? 0;
  const pay = overtimePay(
    split,
    wage,
    multiplier,
    california ? 0 : (bonus.number ?? 0),
  );

  const rows = [
    {
      label: `Ordinary pay, ${hoursText(split.regular)}`,
      value: exact(pay.regularPay),
    },
    {
      label: `Overtime at ${formatNumber(multiplier)} times, ${hoursText(split.overtime)}`,
      value: exact(pay.overtimePay),
    },
    ...(split.double > 0
      ? [
          {
            label: `Double time, ${hoursText(split.double)}`,
            value: exact(pay.doublePay),
          },
        ]
      : []),
    ...(pay.bonus > 0
      ? [
          { label: "Bonus", value: exact(pay.bonus) },
          {
            label: "Extra overtime because of the bonus",
            value: exact(pay.bonusOvertime),
          },
        ]
      : []),
    { label: "Total hours", value: hoursText(total) },
  ];
  const checks: Check[] = [
    ...(split.overtime + split.double === 0
      ? [
          {
            level: "advice",
            text: california
              ? "No overtime this week: no day is over 8 hours and the week isn't over 40."
              : "No overtime this week: the hours are within the weekly limit.",
          } as const,
        ]
      : []),
    ...(rule === "federal" && worked.some((hours) => hours > 8)
      ? [
          {
            level: "advice",
            text: "Federal law counts by the week only. Some states, such as California, also count long days.",
          } as const,
        ]
      : []),
    ...(!own && pay.premium > 0
      ? [
          {
            level: "good",
            text: `${exact(pay.premium)} of this is the extra on top of your regular rate.`,
          } as const,
        ]
      : []),
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Pay per hour"
              prefix={symbol}
              {...hourly.props}
            />
            <SelectField
              label="Overtime rule"
              value={rule}
              onChange={(value) => setRule(value as Rule)}
              options={RULES}
            />
            {own && (
              <>
                <NumberField
                  label="Overtime starts after"
                  suffix="hours"
                  hint="Hours in the week"
                  {...limit.props}
                />
                <NumberField
                  label="Overtime is paid at"
                  suffix="times"
                  hint="1.5 is time and a half, 2 is double"
                  {...rate.props}
                />
              </>
            )}
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">
              Hours worked each day
            </legend>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {DAYS.map((name, index) => (
                <NumberField key={name} label={name} {...days[index].props} />
              ))}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            {!california && (
              <NumberField
                label="Bonus for this week (optional)"
                prefix={symbol}
                hint="One you were promised, such as for output or attendance"
                {...bonus.props}
              />
            )}
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        ready ? (
          <>
            <ResultHero
              label="Pay for the week, before tax"
              value={exact(pay.total)}
              note={`${hoursText(split.overtime + split.double)} of overtime.`}
            />
            <ResultRows rows={rows} />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                ...rows.map(({ label, value }) => `${label}: ${value}`),
                `Pay for the week: ${exact(pay.total)}`,
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            Enter your pay per hour and the hours of each day
          </ResultEmpty>
        )
      }
      working={
        ready && (
          <Working
            steps={[
              {
                label: "Ordinary hours",
                sum: `${formatNumber(split.regular)} × ${exact(wage)}`,
                result: exact(pay.regularPay),
              },
              {
                label: "Overtime hours",
                sum: `${formatNumber(split.overtime)} × ${exact(wage)} × ${formatNumber(multiplier)}`,
                result: exact(pay.overtimePay),
              },
              ...(split.double > 0
                ? [
                    {
                      label: "Double time",
                      sum: `${formatNumber(split.double)} × ${exact(wage)} × 2`,
                      result: exact(pay.doublePay),
                    },
                  ]
                : []),
              ...(pay.bonus > 0
                ? [
                    {
                      label: "The bonus for each hour worked",
                      sum: `${exact(pay.bonus)} ÷ ${formatNumber(total)}`,
                      result: exact(pay.bonus / total),
                    },
                    {
                      label: "Its extra share for overtime hours",
                      sum: `${exact(pay.bonus / total)} × ${formatNumber(multiplier - 1)} × ${formatNumber(split.overtime)}`,
                      result: exact(pay.bonusOvertime),
                    },
                  ]
                : []),
            ]}
          />
        )
      }
    />
  );
};

export default OvertimePayCalculator;
