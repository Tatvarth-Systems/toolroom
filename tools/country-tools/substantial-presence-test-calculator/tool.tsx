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
import { Working } from "@/components/tool/working";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { DateField } from "@/components/ui/date-field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { parseDay, todayIso } from "@/lib/dates";
import { formatNumber, readNumber } from "@/lib/money";
import { useHydrated } from "@/lib/use-hydrated";

import { usDay } from "../_kit/us";
import {
  LIMIT,
  MIN_DAYS,
  presenceTest,
  testVisits,
  type Visit,
  type VisitTest,
  type YearDays,
} from "./logic";

const MODES = [
  { value: "visits", label: "Enter visits" },
  { value: "days", label: "I know my days" },
] as const;

/** Most visits one person can list. */
const MAX_VISITS = 80;

type Row = { id: number; from: string; to: string };

/** Visits that show the usual surprise: about four months each year. */
const exampleFor = (year: number): Row[] => [
  { id: 1, from: `${year - 2}-05-10`, to: `${year - 2}-09-06` },
  { id: 2, from: `${year - 1}-05-03`, to: `${year - 1}-08-30` },
  { id: 3, from: `${year}-04-12`, to: `${year}-08-17` },
];

/** Writes counted days with up to two decimals. */
const count = (value: number): string => formatNumber(value, 2, "en-US");

/** Says "1 day" or "5 days". */
const days = (value: number): string =>
  `${count(value)} ${value === 1 ? "day" : "days"}`;

/** Says what is wrong with a visit, or nothing. */
const rowError = ({ from, to }: Row): string | undefined => {
  const start = parseDay(from);
  const end = parseDay(to);
  if (start === undefined || end === undefined) return undefined;
  if (end < start) return "You left before you arrived";
  return end - start > 1500 ? "Check the years" : undefined;
};

/** The form and the answer; starts again with this year once the browser is ready. */
const PresenceTest = ({ thisYear }: { thisYear: number }) => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("visits");
  const [yearText, setYearText] = useState(String(thisYear));
  const [rows, setRows] = useState(() => exampleFor(thisYear));
  const [typed, setTyped] = useState(["120", "120", "120"]);
  const year = Number(yearText);
  const years = [year, year - 1, year - 2];

  /** Changes one visit. */
  const change = (id: number, patch: Partial<Row>) =>
    setRows(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const visits = rows.flatMap((row): Visit[] => {
    const from = parseDay(row.from);
    const to = parseDay(row.to);
    return from !== undefined && to !== undefined && !rowError(row)
      ? [{ from, to }]
      : [];
  });
  const unread = rows.filter(
    (row) => (row.from || row.to) && !(row.from && row.to),
  ).length;
  const fields = typed.map((text, index) =>
    readNumber(text, {
      integer: true,
      max: years[index] % 4 === 0 ? 366 : 365,
    }),
  );
  const known: YearDays = [
    fields[0].value ?? 0,
    fields[1].value ?? 0,
    fields[2].value ?? 0,
  ];
  const ready =
    mode === "visits"
      ? visits.length > 0
      : fields[0].value !== undefined && fields.every(({ error }) => !error);
  const result: VisitTest | undefined = ready
    ? mode === "visits"
      ? testVisits(visits, year)
      : { ...presenceTest(known), days: known }
    : undefined;

  const checks: Check[] = [];
  if (result) {
    if (result.metOn !== undefined)
      checks.push({
        level: "advice",
        text: `You met the test on ${usDay(result.metOn)}. That normally makes you a tax resident from your first day in the US that year, ${usDay(result.firstDay!)}.`,
      });
    if (result.closerConnection)
      checks.push({
        level: "advice",
        text: `You were there on fewer than ${LIMIT} days in ${year}. If your tax home and closer ties were in another country all year and you haven't applied for a green card, Form 8840 may keep you a nonresident.`,
      });
    if (result.tooFewThisYear)
      checks.push({
        level: "good",
        text: `Your count reaches ${LIMIT}, but you were there on fewer than ${MIN_DAYS} days in ${year}, so you don't meet the test.`,
      });
    if (!result.meets)
      checks.push({
        level: "good",
        text: `${days(result.mostDays - result.days[0])} left: you can spend up to ${result.mostDays} days in the US in ${year} without meeting the test.`,
      });
    if (mode === "visits" && unread > 0)
      checks.push({
        level: "advice",
        text: `${unread === 1 ? "One visit has" : `${unread} visits have`} only one date and ${unread === 1 ? "isn't" : "aren't"} counted.`,
      });
  }
  const summary = result
    ? [
        {
          label: `Days in ${year}, all count`,
          value: count(result.days[0]),
        },
        {
          label: `Days in ${year - 1}, a third counts`,
          value: `${result.days[1]} → ${count(result.days[1] / 3)}`,
        },
        {
          label: `Days in ${year - 2}, a sixth counts`,
          value: `${result.days[2]} → ${count(result.days[2] / 6)}`,
        },
        {
          label: "Counted days",
          value: `${count(result.counted)} of ${LIMIT}`,
          strong: true,
        },
      ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="flex flex-wrap items-end gap-4">
            <SegmentedControl
              label="How to enter your days"
              options={MODES}
              value={mode}
              onChange={setMode}
            />
            <SelectField
              label="Tax year to test"
              value={yearText}
              onChange={setYearText}
              options={[1, 0, -1, -2, -3].map((offset) => ({
                value: String(thisYear + offset),
                label: String(thisYear + offset),
              }))}
              className="w-40"
            />
          </div>
          {mode === "visits" ? (
            <fieldset className="space-y-3">
              <legend className="mb-2 text-sm font-medium">
                Your visits to the US from {year - 2} to {year}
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
                          Arrived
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
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={rows.length >= MAX_VISITS}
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
                  onClick={() => setRows([{ id: 1, from: "", to: "" }])}
                >
                  Clear visits
                </Button>
              </div>
            </fieldset>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              {years.map((item, index) => (
                <NumberField
                  key={index}
                  label={`Days in ${item}`}
                  value={typed[index]}
                  onChange={(text) =>
                    setTyped(
                      typed.map((old, place) => (place === index ? text : old)),
                    )
                  }
                  error={fields[index].error}
                />
              ))}
            </div>
          )}
          <p className="text-sm text-muted">
            Leave out days that don&apos;t count, such as most days on an F or J
            student visa. The list is further down this page.
          </p>
        </>
      }
      results={
        result ? (
          <>
            <ResultHero
              label={`Substantial presence test for ${year}`}
              value={result.meets ? "You meet it" : "You don't meet it"}
              note={
                result.meets
                  ? "The US normally treats you as a tax resident for the year"
                  : "This test alone doesn't make you a US tax resident"
              }
            />
            <ResultRows rows={summary} />
            <CheckList title="What this means" checks={checks} />
            <CopyButton
              value={[
                `Substantial presence test for ${year}: ${result.meets ? "met" : "not met"}`,
                ...summary.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {mode === "visits"
              ? "Enter a visit with both dates"
              : `Enter your days in ${year}`}
          </ResultEmpty>
        )
      }
      working={
        result && (
          <Working
            steps={[
              {
                label: `Counted days (${LIMIT} needed, with at least ${MIN_DAYS} in ${year})`,
                sum: `${result.days[0]} + ${result.days[1]} ÷ 3 + ${result.days[2]} ÷ 6`,
                result: count(result.counted),
              },
            ]}
          />
        )
      }
    />
  );
};

/** Substantial presence test calculator UI: visits or day counts in, US tax residency test out. */
const SubstantialPresenceTestCalculator = () => {
  const hydrated = useHydrated();
  const thisYear = hydrated ? Number(todayIso().slice(0, 4)) : 2026;
  return <PresenceTest key={String(hydrated)} thisYear={thisYear} />;
};

export default SubstantialPresenceTestCalculator;
