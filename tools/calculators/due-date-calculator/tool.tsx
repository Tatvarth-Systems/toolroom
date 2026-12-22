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
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { Select } from "@/components/ui/select";
import { formatDay, parseDay, todayIso, toIsoDate } from "@/lib/dates";
import { useHydrated } from "@/lib/use-hydrated";

import {
  daysPregnant,
  daysToDue,
  dueDate,
  METHODS,
  milestones,
  TERM_DAYS,
  trimester,
  weeksText,
  type DueInput,
  type Method,
} from "./logic";

/** How far back the example's last period lies, in days. */
const EXAMPLE_DAYS = 70;

/** Estimates a due date from a period, conception, IVF transfer or scan, with the weeks so far. */
const DueDateCalculator = () => {
  const hydrated = useHydrated();
  const [method, setMethod] = useState<Method>("period");
  // Undefined until touched, so the example can follow today's date.
  const [typed, setTyped] = useState<string>();
  const { figure, clear } = useFigures(
    { cycle: "28", weeks: "8", days: "0" },
    { cycle: "28", days: "0" },
  );
  const cycle = figure("cycle", { min: 20, max: 45, integer: true });
  const weeks = figure("weeks", { min: 4, max: 41, integer: true });
  const days = figure("days", { max: 6, integer: true });

  const today = hydrated ? parseDay(todayIso()) : undefined;
  const text =
    typed ??
    (today === undefined
      ? ""
      : toIsoDate(
          method === "due"
            ? today + TERM_DAYS - EXAMPLE_DAYS
            : today - EXAMPLE_DAYS,
        ));
  const date = parseDay(text);
  const chosen = METHODS.find(({ value }) => value === method) ?? METHODS[0];
  const late =
    method !== "due" &&
    date !== undefined &&
    today !== undefined &&
    date > today;

  const input: DueInput | undefined =
    date === undefined ||
    late ||
    (method === "period" && cycle.number === undefined) ||
    (method === "scan" && (weeks.number === undefined || days.error))
      ? undefined
      : {
          method,
          date,
          cycle: cycle.number,
          scanAge: (weeks.number ?? 0) * 7 + (days.number ?? 0),
        };
  const due = input && dueDate(input);
  const soFar =
    due !== undefined && today !== undefined
      ? daysPregnant(due, today)
      : undefined;
  // Past 42 weeks the date is from an earlier pregnancy, so counting on makes no sense.
  const current = soFar !== undefined && soFar >= 0 && soFar < 42 * 7;
  const toGo =
    due !== undefined && today !== undefined ? due - today : undefined;
  const offset = input && daysToDue(input);

  /** Changes the method; a due date only means something to its own method, so it isn't carried over as a past one. */
  const changeMethod = (next: Method) => {
    setMethod(next);
    if (typed === undefined) return;
    if (next === "due") setTyped(due === undefined ? "" : toIsoDate(due));
    else if (method === "due") setTyped("");
  };

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="due-method" label="Work it out from">
              <Select
                id="due-method"
                value={method}
                onChange={(event) => changeMethod(event.target.value as Method)}
                className="h-10 w-full"
              >
                {METHODS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </Field>
            <DateField
              label={chosen.date}
              value={text}
              onChange={setTyped}
              error={late ? "This date is in the future" : undefined}
            />
            {method === "period" && (
              <NumberField
                label="Usual cycle length"
                suffix="days"
                hint="From the first day of one period to the next"
                {...cycle.props}
              />
            )}
            {method === "scan" && (
              <div className="grid grid-cols-2 gap-3">
                <NumberField
                  label="Weeks at the scan"
                  hint="As written on the report"
                  {...weeks.props}
                />
                <NumberField label="Extra days" {...days.props} />
              </div>
            )}
          </div>
          <FigureActions
            onClear={() => {
              clear();
              setTyped("");
            }}
          />
        </>
      }
      results={
        due !== undefined ? (
          <>
            <ResultHero
              label={method === "due" ? "Due date" : "Estimated due date"}
              value={formatDay(due)}
              note={
                current && soFar !== undefined
                  ? `${weeksText(soFar)} pregnant today`
                  : undefined
              }
            />
            {current && soFar !== undefined && toGo !== undefined && (
              <ResultRows
                rows={[
                  { label: "Trimester", value: trimester(soFar) },
                  toGo >= 0
                    ? { label: "Time to go", value: weeksText(toGo) }
                    : {
                        label: "Past the due date by",
                        value: weeksText(-toGo),
                      },
                ]}
              />
            )}
            <p className="text-xs leading-relaxed text-muted">
              An estimate to help you plan. If your doctor or midwife gives a
              different date, use theirs.
            </p>
            <CopyButton
              value={milestones(due)
                .map(({ week, label, day }) =>
                  week === 40
                    ? `Due date: ${formatDay(day)}`
                    : `${label} (week ${week}): ${formatDay(day)}`,
                )
                .join("\n")}
              label="Copy the dates"
            />
          </>
        ) : (
          <ResultEmpty>Enter a date to see the due date</ResultEmpty>
        )
      }
      working={
        due !== undefined &&
        date !== undefined && (
          <div className="space-y-5">
            {offset !== undefined && offset > 0 && (
              <Working
                steps={[
                  {
                    label: `Count from the ${chosen.date.toLowerCase()}`,
                    sum: `${formatDay(date)} + ${offset} days`,
                    result: formatDay(due),
                  },
                ]}
              />
            )}
            <FigureTable
              caption="Dates to know"
              head={["Stage", "Weeks", "Date"]}
              rows={milestones(due).map(({ week, label, day }) => [
                label,
                String(week),
                formatDay(day),
              ])}
            />
          </div>
        )
      }
    />
  );
};

export default DueDateCalculator;
