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
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import { convertPay, PERIODS, periodsPerYear, type Period } from "./logic";

/** Short names of the periods in the results. */
const PER: Record<Period, string> = {
  hour: "an hour",
  day: "a day",
  week: "a week",
  "two-weeks": "every two weeks",
  "half-month": "twice a month",
  month: "a month",
  year: "a year",
};

/** Turns pay for an hour, a week, a month or a year into all the others. */
const HourlyToSalaryCalculator = () => {
  const { currency, setCurrency, abroad, symbol, exact } = useCurrency();
  const [period, setPeriod] = useState<Period>("hour");
  const { figure, clear } = useFigures(
    {
      pay: abroad ? "28" : "250",
      hours: "40",
      days: "5",
      weeks: "52",
      raise: "0",
    },
    { hours: "40", days: "5", weeks: "52", raise: "0" },
  );
  const pay = figure("pay", { exclusiveMin: true, max: 1e12 });
  const hours = figure("hours", { exclusiveMin: true, max: 168 });
  const days = figure("days", { exclusiveMin: true, max: 7 });
  const weeks = figure("weeks", { exclusiveMin: true, max: 52 });
  const raise = figure("raise", { min: -100, max: 1000 });

  const ready =
    pay.number !== undefined &&
    hours.number !== undefined &&
    days.number !== undefined &&
    weeks.number !== undefined &&
    !raise.error;
  const schedule = {
    hoursPerWeek: hours.number ?? 1,
    daysPerWeek: days.number ?? 1,
    weeksPerYear: weeks.number ?? 1,
  };
  const percent = raise.number ?? 0;
  const before = convertPay(pay.number ?? 0, period, schedule);
  const answer = convertPay(pay.number ?? 0, period, schedule, percent);
  const counts = periodsPerYear(schedule);
  // Whoever types a yearly salary wants the hourly rate first, and everybody else the year.
  const main: Period = period === "year" ? "hour" : "year";
  const rows = PERIODS.filter(({ value }) => value !== main).map(
    ({ value }) => ({
      label: `Pay ${PER[value]}`,
      value: exact(answer[value]),
    }),
  );

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Pay before tax"
              prefix={symbol}
              {...pay.props}
            />
            <SelectField
              label="For each"
              value={period}
              onChange={(value) => setPeriod(value as Period)}
              options={PERIODS}
            />
            <NumberField label="Hours a week" {...hours.props} />
            <NumberField label="Days a week" {...days.props} />
            <NumberField
              label="Paid weeks a year"
              hint="52 with paid leave. Take off weeks without pay"
              {...weeks.props}
            />
            <NumberField
              label="Raise (optional)"
              suffix="%"
              allowNegative
              {...raise.props}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        ready ? (
          <>
            <ResultHero
              label={`Pay ${PER[main]}, before tax`}
              value={exact(answer[main])}
              note={
                percent !== 0 &&
                `${exact(Math.abs(answer[main] - before[main]))} ${percent > 0 ? "more" : "less"} than before the change.`
              }
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `Pay ${PER[main]}: ${exact(answer[main])}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            Enter your pay and your hours to see every period
          </ResultEmpty>
        )
      }
      working={
        ready && (
          <Working
            steps={[
              {
                label: "Paid hours in a year",
                sum: `${formatNumber(schedule.hoursPerWeek)} hours × ${formatNumber(schedule.weeksPerYear)} weeks`,
                result: `${formatNumber(counts.hour)} hours`,
              },
              ...(period === "year"
                ? []
                : [
                    {
                      label: "Pay for a year",
                      sum: `${exact(pay.number ?? 0)} × ${formatNumber(counts[period])}`,
                      result: exact(before.year),
                    },
                  ]),
              ...(percent
                ? [
                    {
                      label: "With the raise",
                      sum: `${exact(before.year)} × ${formatNumber(1 + percent / 100, 4)}`,
                      result: exact(answer.year),
                    },
                  ]
                : []),
              {
                label: "Pay for an hour",
                sum: `${exact(answer.year)} ÷ ${formatNumber(counts.hour)}`,
                result: exact(answer.hour),
              },
              {
                label: "Pay for a month",
                sum: `${exact(answer.year)} ÷ 12`,
                result: exact(answer.month),
              },
            ]}
          />
        )
      }
    />
  );
};

export default HourlyToSalaryCalculator;
