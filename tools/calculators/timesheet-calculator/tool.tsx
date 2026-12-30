"use client";

import { useId, useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CurrencySelect, useCurrency } from "@/components/tool/currency-select";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NumberField } from "@/components/ui/number-field";
import { Select } from "@/components/ui/select";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, readNumber } from "@/lib/money";
import { AddRow, RowCard, useRows } from "@/tools/calculators/_kit/rows";

import {
  addUp,
  hoursText,
  minutesWorked,
  parseTime,
  type Overtime,
} from "./logic";

const OVERTIME = [
  { value: "none", label: "No overtime" },
  { value: "day", label: "After some hours in a day" },
  { value: "week", label: "After some hours in total" },
] as const;

type Entry = { name: string; start: string; finish: string; rest: string };

/** A labelled time picker; the value is "HH:MM" on a 24-hour clock, or blank. */
const TimeField = ({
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

/** Adds up hours from start and finish times, with breaks, night shifts, overtime and pay. */
const TimesheetCalculator = () => {
  const { currency, setCurrency, abroad, symbol, exact } = useCurrency();
  const [per, setPer] = useState<Overtime["per"]>("none");
  const entries = useRows<Entry>(
    [
      { name: "Monday", start: "09:30", finish: "18:00", rest: "45" },
      { name: "Tuesday", start: "09:15", finish: "18:30", rest: "45" },
      { name: "Wednesday", start: "10:00", finish: "17:30", rest: "30" },
    ],
    { name: "", start: "", finish: "", rest: "" },
    31,
  );
  const { figure, clear } = useFigures(
    { hourly: "", after: "8", rate: abroad ? "1.5" : "2" },
    { after: "8", rate: abroad ? "1.5" : "2" },
  );
  const hourly = figure("hourly", { max: 1e7 });
  const after = figure("after", { max: 744 });
  const rate = figure("rate", { min: 1, max: 10 });

  const list = entries.rows.map((row, index) => {
    const start = parseTime(row.start);
    const finish = parseTime(row.finish);
    const rest = readNumber(row.rest, { max: 1440, integer: true });
    const minutes =
      start !== undefined && finish !== undefined && !rest.error
        ? minutesWorked({ start, finish, rest: rest.value ?? 0 })
        : undefined;
    return {
      name: row.name.trim() || `Day ${index + 1}`,
      night: start !== undefined && finish !== undefined && finish < start,
      error:
        rest.error ??
        (minutes !== undefined && minutes < 0
          ? "Longer than the shift"
          : undefined),
      minutes: minutes !== undefined && minutes >= 0 ? minutes : undefined,
    };
  });
  const ready = list.flatMap(({ name, minutes }) =>
    minutes === undefined ? [] : [{ name, minutes }],
  );
  const skipped = list.length - ready.length;
  const ruled =
    per === "none" || (after.number !== undefined && rate.number !== undefined);
  const answer =
    ready.length > 0 && ruled && !hourly.error
      ? addUp(
          ready.map(({ minutes }) => minutes),
          hourly.number ?? 0,
          {
            per,
            after: Math.round((after.number ?? 0) * 60),
            rate: rate.number ?? 1,
          },
        )
      : undefined;
  const paid = Boolean(hourly.number);
  const rows = answer && [
    {
      label: "As a decimal",
      value: `${formatNumber(answer.total / 60)} hours`,
    },
    ...(per === "none"
      ? []
      : [
          { label: "Ordinary time", value: hoursText(answer.ordinary) },
          { label: "Overtime", value: hoursText(answer.overtime) },
        ]),
    ...(paid && per !== "none"
      ? [
          { label: "Ordinary pay", value: exact(answer.ordinaryPay) },
          { label: "Overtime pay", value: exact(answer.overtimePay) },
        ]
      : []),
    ...(paid
      ? [{ label: "Total pay", value: exact(answer.pay), strong: true }]
      : []),
  ];

  /** Adds a day with the same times as the one before, since most days are alike. */
  const addDay = () => {
    const last = entries.rows.at(-1);
    entries.add(
      last && { start: last.start, finish: last.finish, rest: last.rest },
    );
  };

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="space-y-3">
            <ul className="space-y-3">
              {entries.rows.map((row, index) => (
                <RowCard
                  key={row.id}
                  title={`${list[index].name}${list[index].minutes === undefined ? "" : `: ${hoursText(list[index].minutes ?? 0)}`}${list[index].night ? ", past midnight" : ""}`}
                  onRemove={
                    entries.rows.length > 1
                      ? () => entries.remove(row.id)
                      : undefined
                  }
                >
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <TextField
                      label="Day"
                      value={row.name}
                      maxLength={40}
                      onChange={(name) => entries.change(row.id, { name })}
                    />
                    <NumberField
                      label="Break"
                      suffix="min"
                      value={row.rest}
                      error={list[index].error}
                      onChange={(rest) => entries.change(row.id, { rest })}
                    />
                    <TimeField
                      label="Start"
                      value={row.start}
                      onChange={(start) => entries.change(row.id, { start })}
                    />
                    <TimeField
                      label="Finish"
                      value={row.finish}
                      onChange={(finish) => entries.change(row.id, { finish })}
                    />
                  </div>
                </RowCard>
              ))}
            </ul>
            <AddRow disabled={entries.full} onClick={addDay}>
              Add a day
            </AddRow>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Pay per hour"
              prefix={symbol}
              hint="Optional"
              {...hourly.props}
            />
            <CurrencySelect value={currency} onChange={setCurrency} />
            <Field id="overtime" label="Overtime">
              <Select
                id="overtime"
                value={per}
                onChange={(event) => {
                  const next = event.target.value as Overtime["per"];
                  setPer(next);
                  // A usual starting point for each: 8 hours a day, or 48 a week in India and 40 abroad.
                  if (next !== "none")
                    after.props.onChange(
                      next === "day" ? "8" : abroad ? "40" : "48",
                    );
                }}
                className="h-10 w-full"
              >
                {OVERTIME.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            {per !== "none" && (
              <div className="grid grid-cols-2 gap-3">
                <NumberField label="Starts after" suffix="h" {...after.props} />
                <NumberField label="Paid at" suffix="×" {...rate.props} />
              </div>
            )}
          </div>
          <FigureActions
            onClear={() => {
              clear();
              entries.clear(1);
            }}
          />
        </>
      }
      results={
        answer && rows ? (
          <>
            <ResultHero
              label="Hours worked"
              value={hoursText(answer.total)}
              note={
                skipped > 0
                  ? `${skipped} unfinished ${skipped === 1 ? "day" : "days"} left out`
                  : `Over ${ready.length} ${ready.length === 1 ? "day" : "days"}, without breaks`
              }
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                ...ready.map(
                  ({ name, minutes }) => `${name}: ${hoursText(minutes)}`,
                ),
                `Total: ${hoursText(answer.total)}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy timesheet"
            />
          </>
        ) : (
          <ResultEmpty>Enter a start and a finish time</ResultEmpty>
        )
      }
      working={
        answer && (
          <FigureTable
            caption="Day by day"
            head={["Day", "Hours", "Decimal"]}
            rows={ready.map(({ name, minutes }, index) => [
              `${index + 1}. ${name}`,
              hoursText(minutes),
              formatNumber(minutes / 60),
            ])}
          />
        )
      }
    />
  );
};

export default TimesheetCalculator;
