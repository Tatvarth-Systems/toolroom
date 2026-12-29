"use client";

import { useState } from "react";
import { X } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { useCurrency } from "@/components/tool/currency-select";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { SelectField } from "@/components/ui/select-field";
import { formatDay, parseDay, toIsoDate } from "@/lib/dates";
import type { CurrencyCode } from "@/lib/home-currency";
import { AddRow, useRows } from "@/tools/calculators/_kit/rows";
import {
  holidaysBetween,
  REGIONS,
  type RegionId,
} from "@/tools/office/_kit/world-holidays";

import { counted, formatLongDay, weekdayOf, WEEKDAYS } from "../_kit/calendar";
import {
  countWorkingDays,
  finishDate,
  isWeeklyOff,
  MAX_DAYS,
  WEEKENDS,
  type WeekendId,
} from "./logic";

const MODES = [
  { value: "count", label: "Count the days" },
  { value: "finish", label: "Find the end date" },
] as const;

type HolidaySet = RegionId | "in" | "none";

const HOLIDAY_SETS: readonly { value: HolidaySet; label: string }[] = [
  { value: "none", label: "Only the ones I enter" },
  ...REGIONS.map(({ value, label }) => ({ value, label })),
  { value: "in", label: "India: central government" },
];

/** Lists to start with, by the currency of the visitor's region. Visitors in India start with their own dates. */
const HOME_SETS: Partial<Record<CurrencyCode, HolidaySet>> = {
  USD: "us",
  GBP: "gb-eng",
  CAD: "ca",
  AUD: "au-nsw",
};

/** Counts working days between dates, or finds the date a number of them ends, around weekends and holidays. */
const WorkingDaysCalculator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("count");
  const [start, setStart] = useState("2027-01-01");
  const [end, setEnd] = useState("2027-03-31");
  const [weekend, setWeekend] = useState<WeekendId>("sat-sun");
  const { home, abroad } = useCurrency();
  const holidays = useRows<{ date: string }>(
    abroad ? [] : [{ date: "2027-01-26" }],
    { date: "" },
    60,
  );
  const [chosenSet, setRegion] = useState<HolidaySet>();
  const region = chosenSet ?? HOME_SETS[home] ?? "none";
  const { figure, clear } = useFigures({ count: "30" });
  const count = figure("count", { min: 1, max: 10_000, integer: true });

  const from = parseDay(start);
  const to = parseDay(end);
  const own = holidays.rows.flatMap(({ date }) => parseDay(date) ?? []);
  const error =
    mode === "count" && from !== undefined && to !== undefined
      ? to < from
        ? "This is before the start date"
        : to - from >= MAX_DAYS
          ? "Choose dates within 100 years"
          : undefined
      : undefined;
  // An end date isn't known beforehand, so the search looks ahead far enough for any count allowed.
  const until =
    mode === "count"
      ? to
      : from === undefined
        ? undefined
        : from + 2 * MAX_DAYS;
  const official =
    region !== "none" && from !== undefined && until !== undefined && !error
      ? holidaysBetween(region, from, until)
      : undefined;
  const off = new Set([
    ...own,
    ...(official?.holidays.map(({ day }) => day) ?? []),
  ]);
  const last =
    from === undefined || error
      ? undefined
      : mode === "count"
        ? to
        : count.number === undefined
          ? undefined
          : finishDate(from, count.number, weekend, off);
  const answer =
    from !== undefined && last !== undefined
      ? { from, last, ...countWorkingDays(from, last, weekend, off) }
      : undefined;
  const listed = (official?.holidays ?? []).filter(
    ({ day }) => answer && day <= answer.last && !isWeeklyOff(day, weekend),
  );
  const unknown = (official?.missing ?? []).filter(
    (year) => answer && year <= Number(toIsoDate(answer.last).slice(0, 4)),
  );
  const rows = answer && [
    ...(mode === "finish"
      ? [{ label: "Working days", value: String(answer.working), strong: true }]
      : []),
    { label: "Calendar days", value: counted(answer.total, "day") },
    { label: "Weekly days off", value: counted(answer.weeklyOff, "day") },
    {
      label: "Holidays on working days",
      value: counted(answer.holidays, "day"),
    },
  ];
  const hero =
    answer &&
    (mode === "count"
      ? {
          label: "Working days",
          value: counted(answer.working, "day"),
          note: "Counting both the first and the last date",
        }
      : {
          label: `${counted(answer.working, "working day")} end on`,
          value: formatDay(answer.last),
          note: WEEKDAYS[weekdayOf(answer.last)],
        });

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What to find"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <DateField
              label="First day"
              value={start}
              onChange={setStart}
              hint={mode === "finish" ? "Counted as day 1" : undefined}
            />
            {mode === "count" ? (
              <DateField
                label="Last day"
                value={end}
                onChange={setEnd}
                error={error}
              />
            ) : (
              <NumberField label="Working days" {...count.props} />
            )}
            <Field id="weekly-off" label="Weekly days off">
              <Select
                id="weekly-off"
                value={weekend}
                onChange={(event) =>
                  setWeekend(event.target.value as WeekendId)
                }
                className="h-10 w-full"
              >
                {WEEKENDS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <SelectField
            label="Public holidays"
            value={region}
            onChange={(next) => setRegion(next as HolidaySet)}
            options={HOLIDAY_SETS}
          />
          <div className="space-y-2">
            <p className="text-sm font-medium">Your own holidays</p>
            {holidays.rows.length > 0 && (
              <ul className="grid gap-2 sm:grid-cols-2">
                {holidays.rows.map((row, index) => (
                  <li key={row.id} className="flex items-center gap-1">
                    <Input
                      type="date"
                      aria-label={`Holiday ${index + 1}`}
                      value={row.date}
                      onChange={(event) =>
                        holidays.change(row.id, { date: event.target.value })
                      }
                      className="tabular-nums"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove holiday ${index + 1}`}
                      onClick={() => holidays.remove(row.id)}
                    >
                      <X aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <AddRow disabled={holidays.full} onClick={() => holidays.add()}>
              Add a holiday
            </AddRow>
          </div>
          <FigureActions
            onClear={() => {
              setStart("");
              setEnd("");
              clear();
              holidays.clear(0);
            }}
          />
        </>
      }
      results={
        answer && hero && rows ? (
          <>
            <ResultHero {...hero} />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `${formatLongDay(answer.from)} to ${formatLongDay(answer.last)}`,
                `Working days: ${answer.working}`,
                ...rows
                  .slice(-3)
                  .map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
            {unknown.length > 0 && (
              <p className="text-sm text-warning" role="status">
                No public holidays are known here for{" "}
                {unknown.length > 1
                  ? `${unknown[0]} to ${unknown.at(-1)}`
                  : unknown[0]}
                . Add them yourself.
              </p>
            )}
            {listed.length > 0 && (
              <FigureTable
                caption="Public holidays taken away"
                head={["Holiday", "Date"]}
                rows={listed.map(({ day, name }) => [name, formatDay(day)])}
              />
            )}
          </>
        ) : (
          <ResultEmpty>
            {mode === "count"
              ? "Enter the first and last day"
              : "Enter the first day and how many working days"}
          </ResultEmpty>
        )
      }
      working={
        answer && (
          <Working
            steps={[
              {
                label: "Calendar days, both dates included",
                sum: `${formatDay(answer.from)} to ${formatDay(answer.last)}`,
                result: String(answer.total),
              },
              {
                label: "Take away days off and holidays",
                sum: `${answer.total} − ${answer.weeklyOff} − ${answer.holidays}`,
                result: String(answer.working),
              },
            ]}
          />
        )
      }
    />
  );
};

export default WorkingDaysCalculator;
