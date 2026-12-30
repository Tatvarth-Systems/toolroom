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
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import { BASES, DEATH_DAYS, likelyRange, ratesOf } from "./logic";

const HOURS = [
  { value: "hours", label: "Hours from the records" },
  { value: "people", label: "People, days and hours" },
] as const;

/** LTIFR, TRIR and severity rate from hours worked and the injuries of a period. */
const IncidentRateCalculator = () => {
  const [base, setBase] = useState<string>(BASES[0].value);
  const [source, setSource] = useState<"hours" | "people">("people");
  const { figure, clear } = useFigures({
    hours: "850000",
    people: "420",
    workdays: "250",
    shift: "8",
    overtime: "10000",
    deaths: "0",
    lost: "1",
    restricted: "1",
    medical: "3",
    days: "24",
    charged: "0",
  });
  const count = { max: 10_000, integer: true };
  const hours = figure("hours", { exclusiveMin: true, max: 1e10 });
  const people = figure("people", { exclusiveMin: true, max: 1e7 });
  const workdays = figure("workdays", { exclusiveMin: true, max: 366 });
  const shift = figure("shift", { exclusiveMin: true, max: 24 });
  const overtime = figure("overtime", { max: 1e9 });
  const deaths = figure("deaths", count);
  const lost = figure("lost", count);
  const restricted = figure("restricted", count);
  const medical = figure("medical", count);
  const days = figure("days", { max: 1e7 });
  const charged = figure("charged", { max: 1e7 });
  const counts = [deaths, lost, restricted, medical, days, charged];
  const worked =
    source === "hours"
      ? hours.number
      : people.number && workdays.number && shift.number && !overtime.error
        ? people.number * workdays.number * shift.number +
          (overtime.number ?? 0)
        : undefined;
  const perHours = Number(base);
  const period =
    worked && !counts.some(({ error }) => error)
      ? {
          hours: worked,
          deaths: deaths.number ?? 0,
          lost: lost.number ?? 0,
          restricted: restricted.number ?? 0,
          medical: medical.number ?? 0,
          days: days.number ?? 0,
          charged: charged.number ?? 0,
        }
      : undefined;
  const rates = period && ratesOf(period, perHours);
  /** Writes the likely range of a rate. */
  const range = (number: number) =>
    likelyRange(number)
      .map((limit) => formatNumber((limit * perHours) / worked!, 2))
      .join(" to ");
  const basis = `per ${formatNumber(perHours)} hours`;
  const rows = rates
    ? [
        {
          label: "Lost time injury rate (LTIFR)",
          value: formatNumber(rates.lostRate, 2),
          strong: true,
        },
        {
          label: "Total recordable rate (TRIR)",
          value: formatNumber(rates.recordableRate, 2),
          strong: true,
        },
        {
          label: "Severity rate, days lost",
          value: formatNumber(rates.severity, 1),
          strong: true,
        },
        { label: "DART rate", value: formatNumber(rates.dart, 2) },
        {
          label: "Fatal accident rate, per 100 million hours",
          value: formatNumber(rates.fatal, 1),
        },
        { label: "Hours worked", value: formatNumber(worked!, 0) },
      ]
    : [];

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <SelectField
                label="Rates per"
                value={base}
                onChange={setBase}
                options={BASES}
              />
              <SelectField
                label="Hours worked"
                value={source}
                onChange={(value) => setSource(value as typeof source)}
                options={HOURS}
              />
              {source === "hours" ? (
                <NumberField
                  label="Hours in the period"
                  suffix="hours"
                  hint="Own staff and contractors, with overtime"
                  {...hours.props}
                />
              ) : (
                <>
                  <NumberField
                    label="People at work, average"
                    hint="Own staff and contractors"
                    {...people.props}
                  />
                  <NumberField
                    label="Days worked by each"
                    suffix="days"
                    {...workdays.props}
                  />
                  <NumberField
                    label="Hours a day"
                    suffix="hours"
                    {...shift.props}
                  />
                  <NumberField
                    label="Overtime in all"
                    suffix="hours"
                    {...overtime.props}
                  />
                </>
              )}
            </div>
            <section aria-label="Injuries" className="space-y-3">
              <h2 className="font-sans text-sm font-semibold tracking-normal">
                Cases in the period, each counted once
              </h2>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                <NumberField label="Deaths" {...deaths.props} />
                <NumberField
                  label="Lost time injuries"
                  hint="A day or more away from work"
                  {...lost.props}
                />
                <NumberField
                  label="Restricted work cases"
                  hint="At work, but on other duty"
                  {...restricted.props}
                />
                <NumberField
                  label="Medical treatment cases"
                  hint="More than first aid"
                  {...medical.props}
                />
                <NumberField
                  label="Days lost"
                  suffix="days"
                  hint={`Each death adds ${formatNumber(DEATH_DAYS)}`}
                  {...days.props}
                />
                <NumberField
                  label="Days for permanent disability"
                  suffix="days"
                  hint="By the schedule of IS 3786"
                  {...charged.props}
                />
              </div>
            </section>
            <FigureActions onClear={clear} />
          </>
        }
        results={
          rates && period ? (
            <>
              <ResultHero
                label="LTIFR"
                value={formatNumber(rates.lostRate, 2)}
                note={`Lost time injuries and deaths ${basis}`}
              />
              <ResultRows rows={rows.slice(1)} />
              <CopyButton
                label="Copy the figures"
                value={[
                  `Rates ${basis}`,
                  ...rows.map(({ label, value }) => `${label}: ${value}`),
                ].join("\n")}
              />
            </>
          ) : (
            <ResultEmpty>Enter the hours and the cases</ResultEmpty>
          )
        }
      />
      {rates && period && (
        <FigureTable
          caption="How much chance is in it"
          head={["Rate", "Cases", "Now", "Likely range", "With one case more"]}
          rows={[
            [
              "LTIFR",
              formatNumber(rates.lostTime),
              formatNumber(rates.lostRate, 2),
              range(rates.lostTime),
              formatNumber(((rates.lostTime + 1) * perHours) / worked!, 2),
            ],
            [
              "TRIR",
              formatNumber(rates.recordable),
              formatNumber(rates.recordableRate, 2),
              range(rates.recordable),
              formatNumber(((rates.recordable + 1) * perHours) / worked!, 2),
            ],
          ]}
          note="The range holds the long-run rate with 95% certainty. If last year's rate lies inside it, the change may be luck."
        />
      )}
    </div>
  );
};

export default IncidentRateCalculator;
