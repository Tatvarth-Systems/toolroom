"use client";

import { useId, useState } from "react";
import { Eraser } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureTable } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { formatNumber } from "@/lib/money";
import { parseTime } from "@/tools/calculators/timesheet-calculator/logic";

import {
  clockOf,
  moveClock,
  readDuration,
  readTimes,
  timeBetween,
  timeOfDay,
  wordsOf,
  type Colon,
} from "./logic";

const MODES = [
  { value: "sum", label: "Add up times" },
  { value: "between", label: "Between two times" },
  { value: "move", label: "Later or earlier" },
] as const;

const COLONS = [
  { value: "hours", label: "Hours and minutes" },
  { value: "minutes", label: "Minutes and seconds" },
] as const;

const DIRECTIONS = [
  { value: "later", label: "Later" },
  { value: "earlier", label: "Earlier" },
] as const;

const UNREADABLE = "Write it like 1:30, 1h 30m or 45 min";
const SHOWN_LINES = 3;

/** A labelled clock time in the format of the visitor's device. */
const ClockField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) => {
  const id = useId();
  return (
    <Field id={id} label={label}>
      <Input
        id={id}
        type="time"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="tabular-nums"
      />
    </Field>
  );
};

/** Says how a moved time falls on another day. */
const dayText = (days: number): string => {
  if (days === 0) return "On the same day.";
  if (days === 1) return "On the next day.";
  if (days === -1) return "On the day before.";
  return `${formatNumber(Math.abs(days))} days ${days > 0 ? "later" : "earlier"}.`;
};

/** Adds and subtracts times, measures the time between two clock times and moves a clock time. */
const TimeCalculator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("sum");
  const [list, setList] = useState("2:45\n1h 50m\n35 min\n-0:20");
  const [colon, setColon] = useState<Colon>("hours");
  const [from, setFrom] = useState("09:15");
  const [to, setTo] = useState("17:40");
  const [change, setChange] = useState("9:45");
  const [direction, setDirection] =
    useState<(typeof DIRECTIONS)[number]["value"]>("later");

  const lines = readTimes(list, colon);
  const unread = lines.filter(({ seconds }) => seconds === undefined);
  const read = lines.flatMap(({ text, seconds }) =>
    seconds === undefined ? [] : [{ text, seconds }],
  );
  const start = parseTime(from);
  const end = parseTime(to);
  const length = readDuration(change);

  /** Finds the seconds that the first two modes answer with. */
  const findSeconds = (): number | undefined => {
    if (mode === "sum")
      return read.length
        ? read.reduce((sum, { seconds }) => sum + seconds, 0)
        : undefined;
    return start !== undefined && end !== undefined
      ? timeBetween(start * 60, end * 60)
      : undefined;
  };
  const seconds = mode === "move" ? undefined : findSeconds();
  const moved =
    mode === "move" && start !== undefined && length !== undefined
      ? moveClock(start * 60, direction === "later" ? length : -length)
      : undefined;
  const rows =
    seconds === undefined
      ? []
      : [
          { label: "Hours, minutes, seconds", value: clockOf(seconds) },
          { label: "In hours", value: formatNumber(seconds / 3600, 4) },
          { label: "In minutes", value: formatNumber(seconds / 60) },
          ...(mode === "sum" &&
          read.length > 1 &&
          read.every((item) => item.seconds >= 0)
            ? [
                {
                  label: `Average of ${read.length} times`,
                  value: wordsOf(Math.round(seconds / read.length)),
                },
              ]
            : []),
        ];

  /** Empties the fields of the mode that is open. */
  const clear = () => {
    if (mode === "sum") setList("");
    else {
      setFrom("");
      setTo("");
      setChange("");
    }
  };

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What to work out"
            options={MODES}
            value={mode}
            onChange={setMode}
            className="flex-wrap"
          />
          {mode === "sum" ? (
            <>
              <TextField
                label="Your times, one on each line"
                rows={7}
                value={list}
                onChange={setList}
                spellCheck={false}
                hint="Write 2:45, 1h 50m or 35 min. Put a minus in front to take a time away."
                error={
                  unread.length
                    ? `Can't read ${unread
                        .slice(0, SHOWN_LINES)
                        .map(({ line }) => `line ${line}`)
                        .join(
                          ", ",
                        )}${unread.length > SHOWN_LINES ? ` and ${unread.length - SHOWN_LINES} more` : ""}. ${UNREADABLE}.`
                    : undefined
                }
              />
              <SelectField
                label="A time such as 2:45 means"
                value={colon}
                onChange={(value) => setColon(value as Colon)}
                options={COLONS}
              />
            </>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <ClockField
                label={mode === "between" ? "From" : "Start time"}
                value={from}
                onChange={setFrom}
              />
              {mode === "between" ? (
                <ClockField label="To" value={to} onChange={setTo} />
              ) : (
                <>
                  <TextField
                    label="Hours and minutes"
                    value={change}
                    onChange={setChange}
                    hint="Such as 9:45, 8 hours or 90 min"
                    error={
                      change.trim() && length === undefined
                        ? UNREADABLE
                        : undefined
                    }
                  />
                  <SegmentedControl
                    label="Direction"
                    options={DIRECTIONS}
                    value={direction}
                    onChange={setDirection}
                    className="justify-self-start"
                  />
                </>
              )}
            </div>
          )}
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={clear}>
              <Eraser aria-hidden="true" />
              Clear
            </Button>
          </div>
        </>
      }
      results={
        moved ? (
          <>
            <ResultHero
              label="It will be"
              value={timeOfDay(moved.time)}
              note={dayText(moved.days)}
            />
            <CopyButton value={timeOfDay(moved.time)} label="Copy answer" />
          </>
        ) : seconds !== undefined ? (
          <>
            <ResultHero
              label={mode === "sum" ? "Total time" : "Time between"}
              value={wordsOf(seconds)}
              note={
                mode === "sum"
                  ? unread.length > 0 &&
                    `${unread.length} ${unread.length === 1 ? "line is" : "lines are"} left out.`
                  : start !== undefined &&
                    end !== undefined &&
                    end < start &&
                    "The end is taken to be on the next day."
              }
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                wordsOf(seconds),
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {mode === "sum"
              ? "Type or paste your times to add them up"
              : "Fill in both boxes to see the answer"}
          </ResultEmpty>
        )
      }
      working={
        mode === "sum" &&
        read.length > 0 && (
          <FigureTable
            caption="Running total"
            head={["You wrote", "Read as", "Total"]}
            rows={read.map(({ text, seconds: size }, index) => [
              text,
              wordsOf(size),
              wordsOf(
                read
                  .slice(0, index + 1)
                  .reduce((sum, item) => sum + item.seconds, 0),
              ),
            ])}
          />
        )
      }
    />
  );
};

export default TimeCalculator;
