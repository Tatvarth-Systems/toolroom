"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatDay, parseDay } from "@/lib/dates";
import { formatNumber, formatRupees as rupees } from "@/lib/money";

import { damagesFor, MOST, WEEKLY, type PartWeek } from "./logic";

const PARTS = [
  { value: "whole", label: "As a whole week" },
  { value: "day", label: "By the day" },
  { value: "drop", label: "Not at all" },
] as const;
const DATES = { due: "2026-10-15", done: "2026-11-21" };

/** Damages for late work or supply: weekly rate, part weeks and the cap. */
const LiquidatedDamagesCalculator = () => {
  const [part, setPart] = useState<PartWeek>("whole");
  const [dates, setDates] = useState(DATES);
  const { figure, clear } = useFigures(
    {
      value: "5000000",
      weekly: String(WEEKLY),
      most: String(MOST),
      excused: "14",
    },
    { weekly: String(WEEKLY), most: String(MOST) },
    "en-IN",
  );
  const value = figure("value", { exclusiveMin: true, max: 1e12 });
  const weekly = figure("weekly", { exclusiveMin: true, max: 100 });
  const most = figure("most", { exclusiveMin: true, max: 100 });
  const excused = figure("excused", { max: 10_000, integer: true });
  const due = parseDay(dates.due);
  const done = parseDay(dates.done);
  const late =
    due !== undefined && done !== undefined
      ? Math.max(0, done - due)
      : undefined;
  const isMuch = late !== undefined && (excused.number ?? 0) > late && late > 0;
  const days =
    late === undefined ? undefined : Math.max(0, late - (excused.number ?? 0));
  const result =
    days !== undefined &&
    value.number &&
    weekly.number &&
    most.number &&
    !excused.error
      ? damagesFor({
          value: value.number,
          days,
          weekly: weekly.number,
          most: most.number,
          part,
        })
      : undefined;
  const rows =
    result && due !== undefined
      ? [
          { label: "Late", value: `${formatNumber(late!)} days` },
          {
            label: "Not charged",
            value: `${formatNumber(Math.min(excused.number ?? 0, late!))} days`,
          },
          {
            label: "Charged",
            value: `${formatNumber(days!)} days, ${formatNumber(result.weeks, 2)} weeks`,
            strong: true,
          },
          {
            label: "Share of the value",
            value: `${formatNumber(result.percent, 3)}%`,
          },
          {
            label: "The most by contract",
            value: rupees((value.number! * most.number!) / 100),
          },
          {
            label: "Cap reached on",
            value: formatDay(due + (excused.number ?? 0) + result.capDay),
          },
        ]
      : [];

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Value that damages are counted on"
                prefix="₹"
                hint="Whole contract, or the late part if the contract says so"
                {...value.props}
              />
              <NumberField
                label="Days not charged"
                suffix="days"
                hint="Delay by the client or force majeure, as approved"
                {...excused.props}
                error={
                  excused.error ??
                  (isMuch ? "More than the whole delay" : undefined)
                }
              />
              <DateField
                label="Due on"
                value={dates.due}
                onChange={(next) => setDates({ ...dates, due: next })}
              />
              <DateField
                label="Finished or delivered on"
                value={dates.done}
                onChange={(next) => setDates({ ...dates, done: next })}
              />
              <NumberField
                label="Rate for a week"
                suffix="%"
                {...weekly.props}
              />
              <NumberField label="Cap" suffix="%" {...most.props} />
              <SelectField
                label="A part of a week counts"
                value={part}
                onChange={(next) => setPart(next as PartWeek)}
                options={PARTS}
              />
            </div>
            <FigureActions
              onClear={() => {
                clear();
                setDates({ due: "", done: "" });
              }}
            />
          </>
        }
        results={
          result ? (
            <>
              <ResultHero
                label={days ? "Liquidated damages" : "No damages"}
                value={rupees(result.amount)}
                tone={days ? "default" : "good"}
                note={
                  result.isCapped
                    ? `Capped. Without the cap it would be ${rupees(result.uncapped)}`
                    : late === 0
                      ? "Finished on time"
                      : undefined
                }
              />
              <ResultRows rows={rows} />
              <CopyButton
                label="Copy the figures"
                value={[
                  ...rows.map(({ label, value: text }) => `${label}: ${text}`),
                  `Liquidated damages: ${rupees(result.amount)}`,
                ].join("\n")}
              />
            </>
          ) : (
            <ResultEmpty>Enter the value, both dates and the terms</ResultEmpty>
          )
        }
      />
      {result && days! > 0 && (
        <>
          <Working
            steps={[
              {
                label: "Days charged = delay − days not charged",
                sum: `${formatNumber(late!)} − ${formatNumber(excused.number ?? 0)}`,
                result: `${formatNumber(days!)} days`,
              },
              {
                label: "Share = weeks × rate, up to the cap",
                sum: `${formatNumber(result.weeks, 3)} × ${formatNumber(weekly.number!, 3)}%`,
                result: `${formatNumber(result.percent, 3)}%`,
              },
              {
                label: "Damages = value × share",
                sum: `${rupees(value.number!)} × ${formatNumber(result.percent, 3)}%`,
                result: rupees(result.amount),
              },
            ]}
          />
          <FigureTable
            caption="The same delay, read in three ways"
            head={["A part of a week counts", "Weeks", "Share", "Damages"]}
            rows={PARTS.map(({ value: way, label }) => {
              const other = damagesFor({
                value: value.number!,
                days: days!,
                weekly: weekly.number!,
                most: most.number!,
                part: way,
              });
              return [
                label,
                formatNumber(other.weeks, 2),
                `${formatNumber(other.percent, 3)}%`,
                rupees(other.amount),
              ];
            })}
            note="The wording of your contract decides. Look for “per week or part thereof”."
          />
        </>
      )}
    </div>
  );
};

export default LiquidatedDamagesCalculator;
