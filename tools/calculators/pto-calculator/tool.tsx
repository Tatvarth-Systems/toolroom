"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatDay, parseDay } from "@/lib/dates";
import { formatNumber } from "@/lib/money";

import {
  earnedByHours,
  earnedPerPeriod,
  growPto,
  keepUnder,
  MAX_STEPS,
  PAY_PERIODS,
  type PayPeriod,
} from "./logic";

const MODES = [
  { value: "period", label: "By pay period" },
  { value: "hours", label: "By hours worked" },
] as const;

/** Finds paid leave earned by pay period or by hours worked, and the balance on a date. */
const PtoCalculator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("period");
  const [period, setPeriod] = useState<PayPeriod>("two-weeks");
  const [first, setFirst] = useState("2027-01-08");
  const [until, setUntil] = useState("2027-06-30");
  const { figure, clear } = useFigures(
    {
      yearly: "15",
      day: "8",
      start: "3",
      planned: "0",
      cap: "",
      worked: "640",
      forEvery: "30",
    },
    { day: "8", start: "0", planned: "0", forEvery: "30" },
  );
  const yearly = figure("yearly", { exclusiveMin: true, max: 366 });
  const day = figure("day", { exclusiveMin: true, max: 24 });
  const start = figure("start", { min: -366, max: 1000 });
  const planned = figure("planned", { max: 1000 });
  const cap = figure("cap", { max: 2000 });
  const worked = figure("worked", { max: 1e5 });
  const forEvery = figure("forEvery", { exclusiveMin: true, max: 1000 });

  const perDay = day.number ?? 8;
  const byPeriod = mode === "period";
  /** Writes hours of leave with the days they make. */
  const leave = (hours: number): string =>
    `${formatNumber(hours / perDay)} ${Math.abs(hours / perDay) === 1 ? "day" : "days"}`;
  /** Writes hours of leave. */
  const inHours = (hours: number): string => `${formatNumber(hours)} hours`;

  const from = parseDay(first);
  const to = parseDay(until);
  const shared =
    day.number !== undefined &&
    !start.error &&
    !planned.error &&
    !cap.error &&
    from !== undefined;
  const perPeriod = earnedPerPeriod(yearly.number ?? 0, perDay, period);
  const startHours = (start.number ?? 0) * perDay;
  const usedHours = (planned.number ?? 0) * perDay;
  const capHours = cap.number === undefined ? undefined : cap.number * perDay;
  const rows =
    byPeriod && shared && yearly.number !== undefined && to !== undefined
      ? growPto({
          start: startHours,
          perPeriod,
          period,
          first: from,
          until: to,
          cap: capHours,
        })
      : undefined;
  const byHours =
    worked.number !== undefined &&
    forEvery.number !== undefined &&
    day.number !== undefined &&
    !start.error &&
    !planned.error &&
    !cap.error
      ? keepUnder(
          earnedByHours(worked.number, forEvery.number),
          startHours,
          capHours,
        )
      : undefined;
  const earned = byPeriod
    ? rows?.reduce((sum, row) => sum + row.earned, 0)
    : byHours?.earned;
  const balance =
    earned === undefined ? undefined : startHours + earned - usedHours;
  const lost =
    (byPeriod
      ? rows?.reduce((sum, row) => sum + row.lost, 0)
      : byHours?.lost) ?? 0;

  const results =
    balance !== undefined && earned !== undefined
      ? [
          ...(byPeriod
            ? [
                {
                  label: "Earned each pay period",
                  value: inHours(perPeriod),
                },
              ]
            : []),
          {
            label: byPeriod
              ? `Earned on ${rows?.length} ${rows?.length === 1 ? "payday" : "paydays"}`
              : "Earned from hours worked",
            value: `${inHours(earned)} (${leave(earned)})`,
          },
          { label: "Balance at the start", value: leave(startHours) },
          ...(usedHours
            ? [{ label: "Time off planned", value: `−${leave(usedHours)}` }]
            : []),
        ]
      : [];
  const checks: Check[] = [
    ...(balance !== undefined && balance < 0
      ? [
          {
            level: "missing",
            text: `You would be ${leave(-balance)} short. Ask if leave can be taken in advance or unpaid.`,
          } as const,
        ]
      : []),
    ...(lost > 0.005
      ? [
          {
            level: "advice",
            text: `You reach the limit and lose ${inHours(lost)}. ${usedHours ? "Your planned time off is taken off at the end here, so taking it earlier loses less." : "Time off taken before then would avoid it."}`,
          } as const,
        ]
      : []),
    ...(rows && rows.length === MAX_STEPS
      ? [
          {
            level: "advice",
            text: `Only the first ${MAX_STEPS} paydays are counted.`,
          } as const,
        ]
      : []),
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="How leave is earned"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {byPeriod ? (
              <>
                <NumberField
                  label="Leave for a full year"
                  suffix="days"
                  {...yearly.props}
                />
                <SelectField
                  label="Leave is added"
                  value={period}
                  onChange={(value) => setPeriod(value as PayPeriod)}
                  options={PAY_PERIODS}
                />
                <DateField
                  label="Next payday"
                  value={first}
                  onChange={setFirst}
                />
                <DateField
                  label="Balance on this day"
                  value={until}
                  onChange={setUntil}
                  error={
                    from !== undefined && to !== undefined && to < from
                      ? "This is before the next payday"
                      : undefined
                  }
                />
              </>
            ) : (
              <>
                <NumberField
                  label="Hours worked"
                  suffix="hours"
                  {...worked.props}
                />
                <NumberField
                  label="One hour of leave for every"
                  suffix="hours"
                  {...forEvery.props}
                />
              </>
            )}
            <NumberField
              label="Leave you have now"
              suffix="days"
              allowNegative
              {...start.props}
            />
            <NumberField
              label="Time off you plan to take"
              suffix="days"
              {...planned.props}
            />
            <NumberField
              label="Hours in a workday"
              suffix="hours"
              {...day.props}
            />
            <NumberField
              label="Most you can hold (optional)"
              suffix="days"
              hint="Some employers stop adding leave at a limit"
              {...cap.props}
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        balance !== undefined ? (
          <>
            <ResultHero
              label={
                byPeriod && to !== undefined
                  ? `Balance on ${formatDay(to)}`
                  : "Your balance"
              }
              value={leave(balance)}
              note={inHours(balance)}
              tone={balance < 0 ? "bad" : "default"}
            />
            <ResultRows rows={results} />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                ...results.map(({ label, value }) => `${label}: ${value}`),
                `Balance: ${leave(balance)} (${inHours(balance)})`,
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {byPeriod
              ? "Enter your yearly leave and both dates"
              : "Enter the hours you worked"}
          </ResultEmpty>
        )
      }
      working={
        balance !== undefined &&
        earned !== undefined && (
          <div className="space-y-5">
            <Working
              steps={[
                byPeriod
                  ? {
                      label: "Leave earned each pay period",
                      sum: `${formatNumber(yearly.number ?? 0)} days × ${formatNumber(perDay)} hours ÷ ${PAY_PERIODS.find(({ value }) => value === period)?.perYear}`,
                      result: inHours(perPeriod),
                    }
                  : {
                      label: "Leave earned",
                      sum: `${formatNumber(worked.number ?? 0)} hours ÷ ${formatNumber(forEvery.number ?? 1)}`,
                      result: inHours(
                        earnedByHours(worked.number ?? 0, forEvery.number ?? 1),
                      ),
                    },
                {
                  label: "Start + earned − planned time off",
                  sum: `${formatNumber(startHours)} + ${formatNumber(earned)} − ${formatNumber(usedHours)}`,
                  result: inHours(balance),
                },
              ]}
            />
            {rows && rows.length > 0 && (
              <FigureTable
                caption="Payday by payday"
                head={["Payday", "Earned", "Hours", "Days"]}
                rows={rows.map((row) => [
                  formatDay(row.day),
                  formatNumber(row.earned),
                  formatNumber(row.balance),
                  formatNumber(row.balance / perDay),
                ])}
                note={
                  usedHours > 0 &&
                  "Planned time off isn't in this table. It comes off at the end."
                }
              />
            )}
          </div>
        )
      }
    />
  );
};

export default PtoCalculator;
