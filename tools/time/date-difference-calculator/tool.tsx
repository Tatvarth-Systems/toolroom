"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions } from "@/components/tool/figures";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { parseDay } from "@/lib/dates";

import { counted, formatLongDay, gapText } from "../_kit/calendar";
import { dateDifference } from "./logic";

/** Days, weeks and months between two dates. */
const DateDifferenceCalculator = () => {
  const [first, setFirst] = useState("2027-01-15");
  const [second, setSecond] = useState("2027-06-30");
  const [countLast, setCountLast] = useState(false);
  const from = parseDay(first);
  const to = parseDay(second);
  const answer =
    from !== undefined && to !== undefined
      ? dateDifference(from, to, countLast)
      : undefined;
  const rows = answer && [
    { label: "Years, months and days", value: gapText(answer.gap) },
    {
      label: "Weeks",
      value: `${counted(answer.weeks, "week")}${answer.extraDays ? ` ${counted(answer.extraDays, "day")}` : ""}`,
    },
    {
      label: "Mondays to Fridays",
      value: counted(answer.weekdays, "day"),
    },
    { label: "From", value: formatLongDay(answer.from) },
    { label: "To", value: formatLongDay(answer.to) },
  ];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <DateField label="First date" value={first} onChange={setFirst} />
            <DateField
              label="Second date"
              value={second}
              onChange={setSecond}
            />
          </div>
          <FigureActions
            onClear={() => {
              setFirst("");
              setSecond("");
            }}
          >
            <Checkbox
              label="Count both dates"
              checked={countLast}
              onChange={(event) => setCountLast(event.target.checked)}
            />
          </FigureActions>
        </>
      }
      results={
        answer && rows ? (
          <>
            <ResultHero
              label="Between the dates"
              value={counted(answer.days, "day")}
              note={
                answer.swapped
                  ? "The second date is earlier, so they were counted the other way round"
                  : countLast
                    ? "With the first and the last day"
                    : "Without the last day itself"
              }
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `${formatLongDay(answer.from)} to ${formatLongDay(answer.to)}: ${counted(answer.days, "day")}`,
                ...rows
                  .slice(0, 3)
                  .map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter two dates</ResultEmpty>
        )
      }
    />
  );
};

export default DateDifferenceCalculator;
