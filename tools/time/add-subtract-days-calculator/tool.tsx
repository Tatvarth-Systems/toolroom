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
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { formatDay } from "@/lib/dates";

import { counted, formatLongDay } from "../_kit/calendar";
import { useDateFromToday, useToday } from "../_kit/use-today";
import { moveDate, STEPS, type Step } from "./logic";

const WAYS = [
  { value: "after", label: "Add" },
  { value: "before", label: "Subtract" },
] as const;

const COMMON = [7, 15, 30, 45, 60, 90, 120, 180, 365];

/** Finds the date a number of days, weeks, months, years or weekdays from another. */
const AddSubtractDaysCalculator = () => {
  const start = useDateFromToday();
  const today = useToday();
  const [way, setWay] = useState<(typeof WAYS)[number]["value"]>("after");
  const [step, setStep] = useState<Step>("days");
  const { figure, clear } = useFigures({ amount: "90" });
  const amount = figure("amount", {
    max: step === "years" ? 1000 : 36_500,
    integer: true,
  });
  const sign = way === "after" ? 1 : -1;
  const unit = STEPS.find(({ value }) => value === step) ?? STEPS[0];

  const answer =
    start.day !== undefined && amount.number !== undefined
      ? {
          start: start.day,
          count: amount.number,
          day: moveDate(start.day, sign * amount.number, step),
        }
      : undefined;
  const words =
    answer &&
    `${counted(answer.count, unit.one)} ${way} ${formatDay(answer.start)}`;

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="Direction"
            options={WAYS}
            value={way}
            onChange={setWay}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <DateField
              label="Start date"
              value={start.value}
              onChange={start.setValue}
            />
            <div className="grid grid-cols-2 gap-3">
              <NumberField label="How many" {...amount.props} />
              <Field id="step-unit" label="Of what">
                <Select
                  id="step-unit"
                  value={step}
                  onChange={(event) => setStep(event.target.value as Step)}
                  className="h-10 w-full"
                >
                  {STEPS.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </div>
          <FigureActions
            onClear={() => {
              clear();
              start.reset();
            }}
          />
        </>
      }
      results={
        answer && words ? (
          <>
            <ResultHero
              label={words}
              value={formatDay(answer.day)}
              note={formatLongDay(answer.day).split(",")[0]}
            />
            <ResultRows
              rows={[
                {
                  label: "Days in between",
                  value: counted(Math.abs(answer.day - answer.start), "day"),
                },
                ...(today === undefined || today === answer.start
                  ? []
                  : [
                      {
                        label: "From today",
                        value:
                          answer.day === today
                            ? "Today"
                            : `${counted(Math.abs(answer.day - today), "day")} ${answer.day > today ? "to go" : "ago"}`,
                      },
                    ]),
              ]}
            />
            <CopyButton
              value={`${words}: ${formatLongDay(answer.day)}`}
              label="Copy result"
            />
          </>
        ) : (
          <ResultEmpty>Enter a date and how far to move it</ResultEmpty>
        )
      }
      working={
        start.day !== undefined && (
          <FigureTable
            caption={`Common periods ${way} ${formatDay(start.day)}`}
            head={["Period", "Date"]}
            rows={COMMON.map((days) => [
              counted(days, "day"),
              formatLongDay((start.day ?? 0) + sign * days),
            ])}
          />
        )
      }
    />
  );
};

export default AddSubtractDaysCalculator;
