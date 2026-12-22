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
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { formatNumber } from "@/lib/money";

import {
  DISTANCES,
  formatTime,
  KM_PER_MILE,
  predictTime,
  splits,
  toSeconds,
} from "./logic";

const MODES = [
  { value: "pace", label: "Pace" },
  { value: "time", label: "Time" },
  { value: "distance", label: "Distance" },
] as const;

const UNITS = [
  { value: "km", label: "Kilometres" },
  { value: "mile", label: "Miles" },
] as const;

const PART = { max: 60, exclusiveMax: true, integer: true };

/** Finds running pace, finish time or distance from the other two, with splits and race predictions. */
const RunningPaceCalculator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("pace");
  const [unit, setUnit] = useState<(typeof UNITS)[number]["value"]>("km");
  const [preset, setPreset] = useState("10");
  const { figure, clear } = useFigures(
    {
      distance: "8",
      hours: "0",
      minutes: "55",
      seconds: "0",
      paceMinutes: "5",
      paceSeconds: "30",
    },
    { hours: "0", seconds: "0", paceSeconds: "0" },
  );
  const perUnit = unit === "km" ? 1 : KM_PER_MILE;
  const typedDistance = figure("distance", { exclusiveMin: true, max: 1000 });
  const hours = figure("hours", { max: 99, integer: true });
  const minutes = figure("minutes", PART);
  const seconds = figure("seconds", PART);
  const paceMinutes = figure("paceMinutes", PART);
  const paceSeconds = figure("paceSeconds", PART);

  const givenKm =
    preset === "own"
      ? typedDistance.number !== undefined
        ? typedDistance.number * perUnit
        : undefined
      : Number(preset);
  const givenTime =
    hours.error || minutes.error || seconds.error
      ? 0
      : toSeconds(hours.number ?? 0, minutes.number ?? 0, seconds.number ?? 0);
  // Seconds for one kilometre, whichever unit the pace was typed in.
  const givenPace =
    paceMinutes.error || paceSeconds.error
      ? 0
      : toSeconds(0, paceMinutes.number ?? 0, paceSeconds.number ?? 0) /
        perUnit;

  const run =
    mode === "pace"
      ? givenKm !== undefined && givenTime > 0
        ? { km: givenKm, time: givenTime }
        : undefined
      : mode === "time"
        ? givenKm !== undefined && givenPace > 0
          ? { km: givenKm, time: givenKm * givenPace }
          : undefined
        : givenTime > 0 && givenPace > 0
          ? { km: givenTime / givenPace, time: givenTime }
          : undefined;
  const pace = run ? run.time / run.km : 0;
  const shown = run ? run.km / perUnit : 0;
  /** Writes a distance in the chosen unit. */
  const length = (value: number): string =>
    `${formatNumber(value)} ${unit === "km" ? "km" : value === 1 ? "mile" : "miles"}`;
  const rows = run && [
    { label: "Pace per km", value: formatTime(pace), strong: unit === "km" },
    {
      label: "Pace per mile",
      value: formatTime(pace * KM_PER_MILE),
      strong: unit === "mile",
    },
    {
      label: "Speed",
      value: `${formatNumber(3600 / pace)} km/h`,
    },
    {
      label: "Speed in miles",
      value: `${formatNumber(3600 / pace / KM_PER_MILE)} mph`,
    },
    ...(mode === "distance"
      ? []
      : [{ label: "Distance", value: length(shown) }]),
    ...(mode === "time"
      ? []
      : [{ label: "Time", value: formatTime(run.time) }]),
  ];
  const hero =
    run &&
    {
      pace: {
        label: "Your pace",
        value: `${formatTime(pace * perUnit)} / ${unit}`,
      },
      time: { label: "Finish time", value: formatTime(run.time) },
      distance: { label: "Distance covered", value: length(shown) },
    }[mode];
  // Riegel fitted his formula to efforts of about 3.5 to 230 minutes.
  const predictions =
    run && mode === "pace" && run.time >= 210 && run.time <= 13_800
      ? DISTANCES.filter(
          ({ value }) => Math.abs(Number(value) - run.km) > 0.01,
        ).map(({ value, label }) => ({
          label,
          value: formatTime(predictTime(run.time, run.km, Number(value))),
        }))
      : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="flex flex-wrap gap-3">
            <SegmentedControl
              label="Find"
              options={MODES}
              value={mode}
              onChange={setMode}
            />
            <SegmentedControl
              label="Units"
              options={UNITS}
              value={unit}
              onChange={setUnit}
            />
          </div>
          {mode !== "distance" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="run-distance" label="Race or run">
                <Select
                  id="run-distance"
                  value={preset}
                  onChange={(event) => setPreset(event.target.value)}
                  className="h-10 w-full"
                >
                  {DISTANCES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                  <option value="own">Another distance</option>
                </Select>
              </Field>
              {preset === "own" && (
                <NumberField
                  label="Distance"
                  suffix={unit === "km" ? "km" : "miles"}
                  {...typedDistance.props}
                />
              )}
            </div>
          )}
          {mode !== "time" && (
            <div className="grid grid-cols-3 gap-3">
              <NumberField label="Hours" {...hours.props} />
              <NumberField label="Minutes" {...minutes.props} />
              <NumberField label="Seconds" {...seconds.props} />
            </div>
          )}
          {mode !== "pace" && (
            <div className="space-y-2">
              <p className="text-sm font-medium">{`Pace per ${unit}`}</p>
              <div className="grid grid-cols-2 gap-3">
                <NumberField label="Pace minutes" {...paceMinutes.props} />
                <NumberField label="Pace seconds" {...paceSeconds.props} />
              </div>
            </div>
          )}
          <FigureActions
            onClear={() => {
              clear();
              setPreset("own");
            }}
          />
        </>
      }
      results={
        hero && rows ? (
          <>
            <ResultHero label={hero.label} value={hero.value} />
            <ResultRows rows={rows} />
            {predictions.length > 0 && (
              <div>
                <p className="mb-1 text-sm font-medium">
                  A similar effort over other races
                </p>
                <ResultRows rows={predictions} />
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Assumes you have trained for the distance. Marathon times
                  often come out too fast.
                </p>
              </div>
            )}
            <CopyButton
              value={[
                `${hero.label}: ${hero.value}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {
              {
                pace: "Enter the distance and your time",
                time: "Enter the distance and your pace",
                distance: "Enter your time and pace",
              }[mode]
            }
          </ResultEmpty>
        )
      }
      working={
        run && (
          <div className="space-y-5">
            <Working
              steps={[
                mode === "pace"
                  ? {
                      label: "Time ÷ distance",
                      sum: `${formatTime(run.time)} ÷ ${length(shown)}`,
                      result: `${formatTime(pace * perUnit)} / ${unit}`,
                    }
                  : mode === "time"
                    ? {
                        label: "Pace × distance",
                        sum: `${formatTime(pace * perUnit)} × ${length(shown)}`,
                        result: formatTime(run.time),
                      }
                    : {
                        label: "Time ÷ pace",
                        sum: `${formatTime(run.time)} ÷ ${formatTime(pace * perUnit)}`,
                        result: length(shown),
                      },
              ]}
            />
            <FigureTable
              caption="Splits at an even pace"
              head={[unit === "km" ? "Kilometre" : "Mile", "Time"]}
              rows={splits(shown, pace * perUnit).map(({ at, time }) => [
                formatNumber(at),
                formatTime(time),
              ])}
            />
          </div>
        )
      }
    />
  );
};

export default RunningPaceCalculator;
