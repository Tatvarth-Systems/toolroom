"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatDay } from "@/lib/dates";

import { counted, formatLongDay, yearOf } from "../_kit/calendar";
import { useDateFromToday } from "../_kit/use-today";
import {
  dayOfYear,
  isoText,
  isoWeek,
  isoWeekDates,
  isoWeeksIn,
  usWeek,
} from "./logic";

const MODES = [
  { value: "week", label: "Date to week" },
  { value: "dates", label: "Week to dates" },
] as const;

/** Finds the week number of a date, or the dates of a week. */
const WeekNumberCalculator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("week");
  const date = useDateFromToday();
  const { figure, clear } = useFigures({ year: "2027", week: "1" });
  const year = figure("year", { min: 1900, max: 2200, integer: true });
  const most = isoWeeksIn(year.number ?? 2027);
  const week = figure("week", { min: 1, max: most, integer: true });

  const found =
    mode === "week"
      ? date.day === undefined
        ? undefined
        : isoWeek(date.day)
      : year.number !== undefined && week.number !== undefined
        ? { year: year.number, week: week.number }
        : undefined;
  const span = found && isoWeekDates(found.year, found.week);
  const day = mode === "week" ? date.day : undefined;
  const position = day === undefined ? undefined : dayOfYear(day);
  const otherYear =
    found && day !== undefined && found.year !== yearOf(day)
      ? found.year
      : undefined;
  const rows = found &&
    span && [
      { label: "Written as", value: isoText(found) },
      ...(mode === "week"
        ? [
            {
              label: "This week runs",
              value: `${formatDay(span.from)} to ${formatDay(span.to)}`,
            },
          ]
        : [
            { label: "Starts", value: formatLongDay(span.from) },
            { label: "Ends", value: formatLongDay(span.to) },
          ]),
      ...(day !== undefined && position
        ? [
            { label: "US week (from Sunday)", value: String(usWeek(day)) },
            { label: "Day of the year", value: String(position.number) },
            {
              label: "Left in the year",
              value: counted(position.left, "day"),
            },
          ]
        : []),
      {
        label: `Weeks in ${found.year}`,
        value: String(isoWeeksIn(found.year)),
      },
    ];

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
            {mode === "week" ? (
              <DateField
                label="Date"
                value={date.value}
                onChange={date.setValue}
              />
            ) : (
              <>
                <NumberField label="Year" {...year.props} />
                <NumberField
                  label="Week number"
                  hint={`1 to ${most}`}
                  {...week.props}
                />
              </>
            )}
          </div>
          <FigureActions
            onClear={() => {
              clear();
              date.reset();
            }}
          />
        </>
      }
      results={
        found && span && rows ? (
          <>
            <ResultHero
              label={day === undefined ? isoText(found) : formatLongDay(day)}
              value={
                mode === "week"
                  ? `Week ${found.week}`
                  : `${formatDay(span.from)} to ${formatDay(span.to)}`
              }
              note={
                otherYear !== undefined &&
                `This week belongs to ${otherYear}, not ${yearOf(day ?? 0)}`
              }
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={rows
                .map(({ label, value }) => `${label}: ${value}`)
                .join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {mode === "week" ? "Choose a date" : "Enter a year and a week"}
          </ResultEmpty>
        )
      }
    />
  );
};

export default WeekNumberCalculator;
