"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureTable } from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { formatDay, parseDay, todayIso, toIsoDate } from "@/lib/dates";
import { useHydrated } from "@/lib/use-hydrated";

import {
  daysUsed,
  LIMIT,
  mergeStays,
  planTrip,
  WINDOW,
  type Stay,
} from "./logic";

/** Most visits one person can list. */
const MAX_STAYS = 60;
/** Longest visit accepted, to catch a wrong year. */
const MAX_DAYS = 1500;

type Row = { id: number; from: string; to: string };

/** Moves a date by some days. */
const shift = (iso: string, by: number): string =>
  toIsoDate((parseDay(iso) ?? 0) + by);

/** Two trips and a plan around today, so the example never looks old. */
const exampleFor = (today: string): { rows: Row[]; entry: string } => ({
  rows: [
    { id: 1, from: shift(today, -120), to: shift(today, -82) },
    { id: 2, from: shift(today, -40), to: shift(today, -12) },
  ],
  entry: shift(today, 30),
});

/** Says "1 day" or "5 days". */
const days = (count: number): string =>
  `${count} ${count === 1 ? "day" : "days"}`;

/** Says what is wrong with a visit, or nothing. */
const rowError = ({ from, to }: Row): string | undefined => {
  const start = parseDay(from);
  const end = parseDay(to);
  if (start === undefined || end === undefined) return undefined;
  if (end < start) return "You left before you arrived";
  return end - start > MAX_DAYS ? "Check the years" : undefined;
};

/** The form with the visits and the answer; starts again with today's date once the browser is ready. */
const Planner = ({ today }: { today: string }) => {
  const [rows, setRows] = useState(() => exampleFor(today).rows);
  const [entry, setEntry] = useState(() => exampleFor(today).entry);
  const [exit, setExit] = useState("");

  /** Changes one visit. */
  const change = (id: number, patch: Partial<Row>) =>
    setRows(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const stays = rows.flatMap((row): Stay[] => {
    const from = parseDay(row.from);
    const to = parseDay(row.to);
    return from !== undefined && to !== undefined && !rowError(row)
      ? [{ from, to }]
      : [];
  });
  const unread = rows.filter(
    (row) => (row.from || row.to) && !(row.from && row.to),
  ).length;
  const start = parseDay(entry);
  const end = parseDay(exit);
  const plan = start === undefined ? undefined : planTrip(stays, start);
  const latest = plan?.latest;
  const badExit =
    start !== undefined && end !== undefined && end < start
      ? "This is before the day you enter"
      : undefined;

  const checks: Check[] = [];
  if (plan?.overstay !== undefined)
    checks.push({
      level: "missing",
      text: `The visits above go over 90 days on ${formatDay(plan.overstay)}. Check the dates. If they are right, ask an immigration lawyer or the embassy before you travel.`,
    });
  if (end !== undefined && start !== undefined && !badExit)
    checks.push(
      latest !== undefined && end <= latest
        ? {
            level: "good",
            text: `Leaving on ${formatDay(end)} is fine. That is a stay of ${days(end - start + 1)}.`,
          }
        : {
            level: "missing",
            text: `Leaving on ${formatDay(end)} is too late${latest === undefined ? "" : ` by ${days(end - latest)}`}.`,
          },
    );
  if (unread > 0)
    checks.push({
      level: "advice",
      text: `${unread === 1 ? "One visit has" : `${unread} visits have`} only one date and ${unread === 1 ? "isn't" : "aren't"} counted. If you are still there, enter the day you will leave.`,
    });
  if (plan && latest !== undefined && plan.longest > plan.left)
    checks.push({
      level: "advice",
      text: `You have ${days(plan.left)} left when you arrive, but older days drop out of the 180 while you are there. That is why you can stay ${days(plan.longest)}.`,
    });

  const summary =
    plan && start !== undefined
      ? [
          { label: "Day you enter", value: formatDay(start) },
          {
            label: "180 days counted from",
            value: formatDay(start - WINDOW + 1),
          },
          { label: "Days used by then", value: `${plan.used} of ${LIMIT}` },
          { label: "Days left on that day", value: days(plan.left) },
        ]
      : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <fieldset className="space-y-3">
            <legend className="mb-1 text-sm font-medium">
              Your visits to the Schengen area
            </legend>
            {rows.map((row, index) => (
              <div
                key={row.id}
                className="flex items-start gap-2 max-sm:border-b max-sm:border-border max-sm:pb-3"
              >
                <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
                  <DateField
                    label={
                      <>
                        Entered
                        <span className="sr-only"> on visit {index + 1}</span>
                      </>
                    }
                    value={row.from}
                    onChange={(from) => change(row.id, { from })}
                  />
                  <DateField
                    label={
                      <>
                        Left
                        <span className="sr-only"> on visit {index + 1}</span>
                      </>
                    }
                    value={row.to}
                    onChange={(to) => change(row.id, { to })}
                    error={rowError(row)}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="mt-6.5"
                  aria-label={`Remove visit ${index + 1}`}
                  onClick={() => setRows(rows.filter((old) => old !== row))}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            ))}
            {rows.length === 0 && (
              <p className="text-sm text-muted">
                No visits. You have all 90 days.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={rows.length >= MAX_STAYS}
                onClick={() =>
                  setRows([
                    ...rows,
                    {
                      id: Math.max(0, ...rows.map(({ id }) => id)) + 1,
                      from: "",
                      to: "",
                    },
                  ])
                }
              >
                <Plus aria-hidden="true" />
                Add visit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setRows([{ id: 1, from: "", to: "" }]);
                  setExit("");
                }}
              >
                Clear visits
              </Button>
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            <DateField
              label="Next trip: day you enter"
              value={entry}
              onChange={setEntry}
            />
            <DateField
              label="Day you want to leave (optional)"
              value={exit}
              onChange={setExit}
              error={badExit}
            />
          </div>
        </>
      }
      results={
        plan && start !== undefined ? (
          <>
            {latest !== undefined ? (
              <ResultHero
                label="You can stay until"
                value={formatDay(latest)}
                note={`${days(plan.longest)}, counting the day you arrive and the day you leave`}
              />
            ) : (
              <ResultHero
                label="Too early. You can enter again on"
                value={formatDay(plan.earliest!)}
                note={`All ${LIMIT} days are used on ${formatDay(start)}`}
                tone="bad"
              />
            )}
            <ResultRows rows={summary} />
            <CheckList checks={checks} />
            <CopyButton
              value={[
                ...stays.map(
                  ({ from, to }) => `${formatDay(from)} to ${formatDay(to)}`,
                ),
                ...summary.map(({ label, value }) => `${label}: ${value}`),
                latest === undefined
                  ? `Can enter again on: ${formatDay(plan.earliest!)}`
                  : `Can stay until: ${formatDay(latest)}`,
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>Enter the day you want to travel</ResultEmpty>
        )
      }
      working={
        start !== undefined &&
        stays.length > 0 && (
          <FigureTable
            caption={`What counts on ${formatDay(start)}`}
            head={["Visit", "Counted"]}
            rows={mergeStays(stays)
              .filter(({ from }) => from < start)
              .map((stay) => [
                `${formatDay(stay.from)} – ${formatDay(stay.to)}`,
                `${daysUsed(
                  [{ ...stay, to: Math.min(stay.to, start - 1) }],
                  start,
                )} of ${days(stay.to - stay.from + 1)}`,
              ])}
            note="Only days in the last 180 count. Visits that overlap are joined."
          />
        )
      }
    />
  );
};

/** Schengen calculator UI: visits so far, the next trip, and how long it may last. */
const SchengenCalculator = () => {
  const hydrated = useHydrated();
  return (
    <Planner
      key={String(hydrated)}
      today={hydrated ? todayIso() : "2026-12-29"}
    />
  );
};

export default SchengenCalculator;
