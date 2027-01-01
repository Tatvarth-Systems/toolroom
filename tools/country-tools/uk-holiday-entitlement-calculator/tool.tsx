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
import { Working, type WorkingStep } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { parseDay, todayIso } from "@/lib/dates";
import { formatNumber } from "@/lib/money";
import { useHydrated } from "@/lib/use-hydrated";

import { ukDay } from "../_kit/uk";
import { parseNumberList } from "../../calculators/_kit/number-list";
import {
  entitlement,
  IRREGULAR_SHARE,
  irregularHoliday,
  MAX_DAYS,
  shiftsPerWeek,
  WEEKS,
} from "./logic";

const PATTERNS = [
  { value: "days", label: "Fixed days" },
  { value: "shifts", label: "Shifts" },
  { value: "irregular", label: "Irregular hours" },
] as const;

const SITUATIONS = [
  { value: "full", label: "Employed all year" },
  { value: "start", label: "Starting during the year" },
  { value: "leave", label: "Leaving during the year" },
  { value: "both", label: "Starting and leaving" },
] as const;

const EXAMPLE = {
  days: "3",
  hours: "",
  shifts: "4",
  cycle: "8",
  taken: "",
};

/** Writes a number of days or hours the British way. */
const show = (value: number, digits = 2): string =>
  formatNumber(value, digits, "en-GB");

/** Says "1 day" or "16.8 days". */
const amount = (value: number, unit: string): string =>
  `${show(value)} ${unit}${value === 1 ? "" : "s"}`;

/** Holiday for people with fixed days or shifts, for a whole or part of a leave year. */
const RegularHoliday = ({
  shiftWork,
  thisYear,
}: {
  shiftWork: boolean;
  thisYear: number;
}) => {
  const { figure, clear } = useFigures(EXAMPLE, {}, "en-GB");
  const [situation, setSituation] =
    useState<(typeof SITUATIONS)[number]["value"]>("full");
  const [yearText, setYearText] = useState(`${thisYear}-01-01`);
  const [startText, setStartText] = useState(`${thisYear}-06-15`);
  const [endText, setEndText] = useState(`${thisYear}-10-31`);
  const unit = shiftWork ? "shift" : "day";

  const days = figure("days", { max: 7, exclusiveMin: true });
  const hours = figure("hours", { max: 168, exclusiveMin: true });
  const shifts = figure("shifts", { max: 60, exclusiveMin: true });
  const cycle = figure("cycle", { max: 366, exclusiveMin: true });
  const taken = figure("taken", { max: 366 });

  const shiftError =
    shifts.number !== undefined &&
    cycle.number !== undefined &&
    shifts.number > cycle.number
      ? "Can't be more than the days in the pattern"
      : undefined;
  const perWeek = shiftWork
    ? shifts.number !== undefined && cycle.number !== undefined && !shiftError
      ? shiftsPerWeek(shifts.number, cycle.number)
      : undefined
    : days.number;

  const starts = situation === "start" || situation === "both";
  const leaves = situation === "leave" || situation === "both";
  const yearStart = parseDay(yearText);
  const start = starts ? parseDay(startText) : undefined;
  const end = leaves ? parseDay(endText) : undefined;
  const whole =
    yearStart === undefined ? undefined : entitlement(5, { yearStart });

  /** Says what is wrong with a date in the job, or nothing. */
  const outside = (day?: number): string | undefined =>
    day !== undefined &&
    yearStart !== undefined &&
    whole &&
    (day < yearStart || day > whole.yearEnd)
      ? `Must be in the leave year, ${ukDay(yearStart)} to ${ukDay(whole.yearEnd)}`
      : undefined;
  const startError = outside(start);
  const endError =
    outside(end) ??
    (start !== undefined && end !== undefined && end < start
      ? "Must be after the first day"
      : undefined);
  const ready =
    perWeek !== undefined &&
    yearStart !== undefined &&
    (!starts || (start !== undefined && !startError)) &&
    (!leaves || (end !== undefined && !endError)) &&
    !hours.error &&
    !taken.error;
  const result = ready
    ? entitlement(perWeek, { yearStart, start, end })
    : undefined;
  const dayLength =
    !shiftWork && hours.number !== undefined && days.number !== undefined
      ? hours.number / days.number
      : undefined;
  const left =
    result && taken.number !== undefined
      ? result.days - taken.number
      : undefined;

  const rows = result
    ? [
        ...(dayLength !== undefined
          ? [
              {
                label: `In hours, at ${show(dayLength)} a day`,
                value: amount(result.days * dayLength, "hour"),
              },
            ]
          : []),
        ...(situation !== "full"
          ? [
              {
                label: "For a full leave year",
                value: amount(result.full, unit),
              },
            ]
          : []),
        ...(taken.number !== undefined
          ? [{ label: "Already taken", value: amount(taken.number, unit) }]
          : []),
        ...(left !== undefined
          ? [
              {
                label: left < 0 ? "Taken too many" : "Still to take",
                value: amount(Math.abs(left), unit),
                strong: true,
              },
            ]
          : []),
      ]
    : [];

  const checks: Check[] = [];
  if (result && perWeek !== undefined) {
    if (WEEKS * perWeek > MAX_DAYS)
      checks.push({
        level: "advice",
        text: `The law stops at ${MAX_DAYS} days, even for people who work more than 5 days a week.`,
      });
    if (left !== undefined && leaves && left > 0)
      checks.push({
        level: "good",
        text: `Your employer must pay you for legal holiday you haven't taken when you leave: ${amount(left, unit)}.`,
      });
    if (left !== undefined && leaves && left < 0)
      checks.push({
        level: "advice",
        text: "An employer may only take money back for extra holiday if that was agreed in writing beforehand.",
      });
    checks.push({
      level: "advice",
      text: "Bank holidays may be part of this number. Your contract says whether you get them on top.",
    });
  }

  const steps: WorkingStep[] =
    result && perWeek !== undefined
      ? [
          ...(shiftWork
            ? [
                {
                  label: "Shifts in an average week",
                  sum: `${show(shifts.number!)} ÷ ${show(cycle.number!)} × 7`,
                  result: show(perWeek, 3),
                },
              ]
            : []),
          {
            label: "Holiday for a full leave year",
            sum: `${WEEKS} weeks × ${show(perWeek, 3)}${WEEKS * perWeek > MAX_DAYS ? `, at most ${MAX_DAYS}` : ""}`,
            result: show(result.full),
          },
          ...(result.months !== undefined
            ? [
                {
                  label: `Months begun before ${ukDay(result.yearEnd)}, rounded up to a half ${unit}`,
                  sum: `${show(result.full)} × ${result.months} ÷ 12`,
                  result: show(result.days),
                },
              ]
            : []),
          ...(result.employed !== undefined
            ? [
                {
                  label: `Calendar days employed in the leave year, rounded up`,
                  sum: `${show(result.full)} × ${result.employed} ÷ ${result.yearLength}`,
                  result: show(result.days),
                },
              ]
            : []),
        ]
      : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {shiftWork ? (
              <>
                <NumberField
                  label="Shifts in your pattern"
                  hint="4 for four on, four off"
                  {...shifts.props}
                  error={shifts.error ?? shiftError}
                />
                <NumberField
                  label="Days until the pattern repeats"
                  hint="8 for four on, four off"
                  {...cycle.props}
                />
              </>
            ) : (
              <>
                <NumberField label="Days worked per week" {...days.props} />
                <NumberField
                  label="Hours worked per week"
                  hint="Optional, to see the holiday in hours"
                  {...hours.props}
                />
              </>
            )}
            <SelectField
              label="Your year"
              value={situation}
              onChange={(value) =>
                setSituation(value as (typeof SITUATIONS)[number]["value"])
              }
              options={SITUATIONS}
            />
            <DateField
              label="Leave year starts"
              value={yearText}
              onChange={setYearText}
              hint="In your contract, often 1 January or 1 April"
            />
            {starts && (
              <DateField
                label="First day in the job"
                value={startText}
                onChange={setStartText}
                error={startError}
              />
            )}
            {leaves && (
              <DateField
                label="Last day in the job"
                value={endText}
                onChange={setEndText}
                error={endError}
              />
            )}
            <NumberField
              label={
                shiftWork ? "Shifts already taken off" : "Days already taken"
              }
              hint="Optional"
              {...taken.props}
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label="Legal minimum paid holiday"
              value={amount(result.days, unit)}
              note={
                situation === "full"
                  ? "For the whole leave year"
                  : "For your part of the leave year"
              }
            />
            <ResultRows rows={rows} />
            <CheckList title="Good to know" checks={checks} />
            <CopyButton
              value={[
                `Legal minimum paid holiday: ${amount(result.days, unit)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {shiftWork
              ? "Enter your shift pattern and dates"
              : "Enter your days per week and dates"}
          </ResultEmpty>
        )
      }
      working={result && <Working steps={steps} />}
    />
  );
};

/** Holiday earned by irregular-hours and part-year workers in each pay period. */
const IrregularHoliday = () => {
  const [list, setList] = useState("30\n22.5\n41\n0\n18");
  const { values, skipped } = parseNumberList(list);
  const hours = values.filter((value) => value >= 0 && value <= 744);
  const left = skipped.length + values.length - hours.length;
  const result = hours.length > 0 ? irregularHoliday(hours) : undefined;

  return (
    <CalculatorLayout
      inputs={
        <>
          <TextField
            label="Hours worked in each pay period"
            rows={7}
            value={list}
            onChange={setList}
            hint={
              left > 0
                ? `Left out ${left === 1 ? "1 entry" : `${left} entries`} that can't be hours in a pay period`
                : "One week or month on each line. For England, Scotland and Wales"
            }
          />
          <FigureActions onClear={() => setList("")} />
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label="Paid holiday earned"
              value={amount(result.holiday, "hour")}
              note={`${IRREGULAR_SHARE}% of the hours in each pay period, rounded to the hour`}
            />
            <ResultRows
              rows={[
                { label: "Hours worked", value: show(result.worked) },
                { label: "Pay periods", value: String(result.periods.length) },
              ]}
            />
            <CopyButton
              value={`Hours worked: ${show(result.worked)}\nPaid holiday earned: ${amount(result.holiday, "hour")}`}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter the hours of at least one pay period</ResultEmpty>
        )
      }
      working={
        result && (
          <FigureTable
            caption="Holiday earned in each pay period"
            head={["Period", "Hours", `× ${IRREGULAR_SHARE}%`, "Holiday"]}
            rows={result.periods.map(({ worked, exact, holiday }, index) => [
              String(index + 1),
              show(worked),
              show(exact, 3),
              amount(holiday, "hour"),
            ])}
            note="For England, Scotland and Wales; Northern Ireland works it out differently. Half an hour or more counts as a full hour. A year's legal holiday stops at 5.6 weeks."
          />
        )
      }
    />
  );
};

/** UK holiday entitlement calculator UI: fixed days, shifts or irregular hours in, legal paid holiday out. */
const UkHolidayEntitlementCalculator = () => {
  const hydrated = useHydrated();
  const [pattern, setPattern] =
    useState<(typeof PATTERNS)[number]["value"]>("days");
  const thisYear = hydrated ? Number(todayIso().slice(0, 4)) : 2026;

  return (
    <div className="space-y-5">
      <SegmentedControl
        label="How you work"
        options={PATTERNS}
        value={pattern}
        onChange={setPattern}
      />
      {pattern === "irregular" ? (
        <IrregularHoliday />
      ) : (
        <RegularHoliday
          key={`${pattern}-${hydrated}`}
          shiftWork={pattern === "shifts"}
          thisYear={thisYear}
        />
      )}
    </div>
  );
};

export default UkHolidayEntitlementCalculator;
