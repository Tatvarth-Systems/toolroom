"use client";

import { useId, useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";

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
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { toCsv } from "@/lib/csv";
import { parseDay, todayIso, toIsoDate } from "@/lib/dates";
import { downloadText } from "@/lib/download";
import { formatNumber, readNumber } from "@/lib/money";
import { useHydrated } from "@/lib/use-hydrated";

import { cents, usDay } from "../_kit/us";
import {
  calculateMileage,
  irsRate,
  PURPOSES,
  type Purpose,
  type Trip,
} from "./logic";

/** Most trips one claim can list. */
const MAX_TRIPS = 200;
const MILES = { max: 100_000, locale: "en-US" };

type Row = {
  id: number;
  date: string;
  purpose: Purpose;
  miles: string;
  note: string;
};

/** Three trips in the last weeks, so the example never looks old. */
const exampleFor = (today: string): Row[] => {
  const day = parseDay(today) ?? 0;
  return [
    {
      id: 1,
      date: toIsoDate(day - 13),
      purpose: "business",
      miles: "42",
      note: "Client visit, Fort Worth",
    },
    {
      id: 2,
      date: toIsoDate(day - 6),
      purpose: "business",
      miles: "118.4",
      note: "Job site, Waco",
    },
    {
      id: 3,
      date: toIsoDate(day - 1),
      purpose: "business",
      miles: "9.5",
      note: "Bank and post office",
    },
  ];
};

/** Writes a count of miles the American way. */
const miles = (value: number): string => formatNumber(value, 1, "en-US");

/** Writes a rate such as 76.5¢. */
const rateText = (value: number): string =>
  `${formatNumber(value, 3, "en-US")}¢`;

/** Writes a day as 12/15/26, short enough for the table on a phone. */
const shortDay = (day: number): string =>
  toIsoDate(day).replace(/^..(..)-(..)-(..)$/, "$2/$3/$1");

/** Names a purpose for reading. */
const purposeName = (purpose: Purpose): string =>
  PURPOSES.find(({ value }) => value === purpose)!.label;

/** The list of trips and what they pay; starts again with today's date once the browser is ready. */
const TripLog = ({ today }: { today: string }) => {
  const [rows, setRows] = useState(() => exampleFor(today));
  const [ownText, setOwnText] = useState("");
  const listId = useId();
  const own = readNumber(ownText, { max: 500 });

  /** Changes one trip. */
  const change = (id: number, patch: Partial<Row>) =>
    setRows(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const read = rows.map((row) => ({
    row,
    day: parseDay(row.date),
    miles: readNumber(row.miles, MILES),
  }));
  const trips = read.flatMap(({ row, day, miles: length }): Trip[] =>
    day !== undefined && length.value
      ? [{ day, purpose: row.purpose, miles: length.value, note: row.note }]
      : [],
  );
  const unread = read.filter(
    ({ row, day, miles: length }) =>
      (day === undefined || !length.value) &&
      Boolean(row.miles.trim() || row.note.trim()),
  ).length;
  const result = calculateMileage(trips, own.value);
  const over = result.businessPaid - result.businessAtIrs;

  const checks: Check[] = [];
  if (result.unknown > 0)
    checks.push({
      level: "missing",
      text: `${result.unknown === 1 ? "One trip is" : `${result.unknown} trips are`} outside 2024 to 2027, so there is no rate for ${result.unknown === 1 ? "it" : "them"} here. Check the date.`,
    });
  if (unread > 0)
    checks.push({
      level: "advice",
      text: `${unread === 1 ? "One trip has" : `${unread} trips have`} no date or miles yet and ${unread === 1 ? "isn't" : "aren't"} counted.`,
    });
  if (own.value !== undefined && over >= 0.01)
    checks.push({
      level: "advice",
      text: `Your rate pays ${cents(over)} more than the IRS rate would. That part is normally taxed as wages.`,
    });
  if (own.value !== undefined && over <= -0.01)
    checks.push({
      level: "advice",
      text: `At the IRS rate the business trips would pay ${cents(-over)} more.`,
    });

  /** Saves the claim as a file for a spreadsheet. */
  const save = () =>
    downloadText(
      toCsv([
        ["Date", "Purpose", "Trip", "Miles", "Rate per mile", "Amount"],
        ...result.trips.map((trip) => [
          toIsoDate(trip.day),
          purposeName(trip.purpose),
          trip.note,
          String(trip.miles),
          String(trip.rate / 100),
          trip.amount.toFixed(2),
        ]),
        ["Total", "", "", String(result.miles), "", result.total.toFixed(2)],
      ]),
      "mileage.csv",
      "text/csv;charset=utf-8",
    );

  return (
    <CalculatorLayout
      inputs={
        <>
          <fieldset className="space-y-4" aria-describedby={listId}>
            <legend className="mb-1 text-sm font-medium">Your trips</legend>
            <p id={listId} className="text-sm text-muted">
              Each trip gets the IRS rate of its own date.
            </p>
            {read.map(({ row, day, miles: length }, index) => {
              const rate =
                day === undefined ? undefined : irsRate(day, row.purpose);
              const label = (
                <span className="sr-only"> of trip {index + 1}</span>
              );
              return (
                <div
                  key={row.id}
                  className="flex items-start gap-2 border-b border-border pb-4"
                >
                  <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-3">
                    <DateField
                      label={<>Date{label}</>}
                      value={row.date}
                      onChange={(date) => change(row.id, { date })}
                      error={
                        day !== undefined && rate === undefined
                          ? "2024 to 2027 only"
                          : undefined
                      }
                    />
                    <NumberField
                      label={<>Miles{label}</>}
                      value={row.miles}
                      onChange={(text) => change(row.id, { miles: text })}
                      error={length.error}
                    />
                    <SelectField
                      label={<>Purpose{label}</>}
                      value={row.purpose}
                      onChange={(purpose) =>
                        change(row.id, { purpose: purpose as Purpose })
                      }
                      options={PURPOSES}
                    />
                    <TextField
                      label={<>Where and why{label}</>}
                      value={row.note}
                      onChange={(note) => change(row.id, { note })}
                      maxLength={200}
                      className="sm:col-span-3"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="mt-6.5"
                    aria-label={`Remove trip ${index + 1}`}
                    onClick={() => setRows(rows.filter((old) => old !== row))}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              );
            })}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={rows.length >= MAX_TRIPS}
                onClick={() =>
                  setRows([
                    ...rows,
                    {
                      id: Math.max(0, ...rows.map(({ id }) => id)) + 1,
                      date: rows.at(-1)?.date ?? today,
                      purpose: rows.at(-1)?.purpose ?? "business",
                      miles: "",
                      note: "",
                    },
                  ])
                }
              >
                <Plus aria-hidden="true" />
                Add trip
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setRows([
                    {
                      id: 1,
                      date: today,
                      purpose: "business",
                      miles: "",
                      note: "",
                    },
                  ])
                }
              >
                Clear trips
              </Button>
            </div>
          </fieldset>
          <NumberField
            label="Your employer's own business rate"
            suffix="¢ / mile"
            hint="Leave blank to use the IRS rate"
            value={ownText}
            onChange={setOwnText}
            error={own.error}
            className="sm:max-w-xs"
          />
        </>
      }
      results={
        result.trips.length > 0 && !own.error ? (
          <>
            <ResultHero
              label="Total for your trips"
              value={cents(result.total)}
              note={`${miles(result.miles)} miles in ${result.trips.length} ${result.trips.length === 1 ? "trip" : "trips"}`}
            />
            <ResultRows
              rows={[
                ...result.groups.map((group) => ({
                  label: `${purposeName(group.purpose)}, ${miles(group.miles)} mi at ${rateText(group.rate)}`,
                  value: cents(group.amount),
                })),
                { label: "Total", value: cents(result.total), strong: true },
              ]}
            />
            <CheckList checks={checks} />
            <div className="flex flex-wrap gap-2">
              <Button onClick={save}>
                <Download aria-hidden="true" />
                Download CSV
              </Button>
              <CopyButton
                value={[
                  ...result.trips.map(
                    (trip) =>
                      `${usDay(trip.day)}: ${trip.note ? `${trip.note}, ` : ""}${miles(trip.miles)} mi × ${rateText(trip.rate)} = ${cents(trip.amount)}`,
                  ),
                  `Total: ${cents(result.total)}`,
                ].join("\n")}
                label="Copy results"
              />
            </div>
          </>
        ) : (
          <>
            <ResultEmpty>Enter a date and miles to see the amount</ResultEmpty>
            <CheckList checks={checks} />
          </>
        )
      }
      working={
        result.trips.length > 0 &&
        !own.error && (
          <FigureTable
            caption="Trip by trip"
            head={["Date", "Miles", "Rate", "Amount"]}
            rows={result.trips.map((trip) => [
              shortDay(trip.day),
              miles(trip.miles),
              rateText(trip.rate),
              cents(trip.amount),
            ])}
            note="Nothing here is saved. Download the CSV before you close the page."
          />
        )
      }
    />
  );
};

/** Mileage reimbursement calculator UI: a list of trips priced at the IRS rate of each day. */
const MileageReimbursementCalculator = () => {
  const hydrated = useHydrated();
  return (
    <TripLog
      key={String(hydrated)}
      today={hydrated ? todayIso() : "2026-12-29"}
    />
  );
};

export default MileageReimbursementCalculator;
