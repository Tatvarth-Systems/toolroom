"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { addMonths, formatDay, parseDay } from "@/lib/dates";
import {
  counted,
  formatLongDay,
  gapText,
  weekdayOf,
  WEEKDAYS,
} from "@/tools/time/_kit/calendar";
import { useDateFromToday } from "@/tools/time/_kit/use-today";

import { ageOn } from "./logic";

/** Exact age on any date, with totals and the next birthday. */
const AgeCalculator = () => {
  const [birth, setBirth] = useState("1998-08-15");
  const on = useDateFromToday();
  const born = parseDay(birth);
  const early = born !== undefined && on.day !== undefined && on.day < born;
  const answer =
    born !== undefined && on.day !== undefined && !early
      ? { born, on: on.day, ...ageOn(born, on.day) }
      : undefined;
  const birthdayToday =
    answer && answer.gap.months === 0 && answer.gap.days === 0;
  const { years, months, days } = answer?.gap ?? {
    years: 0,
    months: 0,
    days: 0,
  };
  const rows = answer && [
    { label: "In months", value: counted(answer.months, "month") },
    { label: "In weeks", value: counted(answer.weeks, "week") },
    { label: "In days", value: counted(answer.days, "day") },
    { label: "Born on a", value: WEEKDAYS[weekdayOf(answer.born)] },
    {
      label: `Turns ${answer.turning} on`,
      value: formatLongDay(answer.nextBirthday),
    },
    {
      label: "Days until then",
      value: counted(answer.nextBirthday - answer.on, "day"),
    },
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <DateField
              label="Date of birth"
              value={birth}
              onChange={setBirth}
            />
            <DateField
              label="Age on"
              value={on.value}
              onChange={on.setValue}
              hint="Today, or the date a form asks about"
              error={early ? "This is before the date of birth" : undefined}
            />
          </div>
          <FigureActions
            onClear={() => {
              setBirth("");
              on.reset();
            }}
          />
        </>
      }
      results={
        answer && rows ? (
          <>
            <ResultHero
              label={`Age on ${formatDay(answer.on)}`}
              value={gapText(answer.gap)}
              note={birthdayToday && answer.days > 0 && "Birthday on this day"}
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `Age on ${formatDay(answer.on)}: ${gapText(answer.gap)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter a date of birth</ResultEmpty>
        )
      }
      working={
        answer && (
          <Working
            steps={[
              {
                label: "Whole years",
                sum: `${formatDay(answer.born)} to ${formatDay(addMonths(answer.born, years * 12))}`,
                result: counted(years, "year"),
              },
              {
                label: "Whole months after that",
                sum: `to ${formatDay(addMonths(answer.born, answer.months))}`,
                result: counted(months, "month"),
              },
              {
                label: "Days left over",
                sum: `to ${formatDay(answer.on)}`,
                result: counted(days, "day"),
              },
            ]}
          />
        )
      }
    />
  );
};

export default AgeCalculator;
