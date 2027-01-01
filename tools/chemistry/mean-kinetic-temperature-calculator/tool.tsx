"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, readNumber } from "@/lib/money";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";

import { formatFixed } from "../_kit/amounts";
import {
  HOUR,
  intervalOf,
  isTimed,
  meanKinetic,
  outsideRange,
  readLog,
  STORAGE,
  worstWindow,
  type Unit,
} from "./logic";

const UNITS = [
  { value: "c", label: "Log is in °C" },
  { value: "f", label: "Log is in °F" },
] as const;

const CONDITIONS = [
  ...STORAGE.map(({ value, label }) => ({ value, label })),
  { value: "own", label: "My own range" },
];

/** Builds a day of hourly readings from a fridge that warmed up for four hours. */
const SAMPLE = [
  "Time,Temperature (°C)",
  ...Array.from({ length: 24 }, (_, hour) => {
    const warm = hour >= 10 && hour < 14;
    return `2026-05-04 ${String(hour).padStart(2, "0")}:00,${warm ? "15.0" : "5.0"}`;
  }),
].join("\n");

/** Writes a stretch of time in minutes, hours or days. */
const writeSpan = (milliseconds: number): string => {
  const hours = milliseconds / HOUR;
  if (hours < 1) return `${formatNumber(hours * 60, 0)} minutes`;
  if (hours < 72) return `${formatNumber(hours, 1)} hours`;
  return `${formatNumber(hours / 24, 1)} days`;
};

/** Writes how many readings there are, with the verb that fits. */
const writeCount = (count: number): string =>
  count === 1 ? "1 reading is" : `${formatNumber(count)} readings are`;

/** Writes the time of a reading as it stood in the log. */
const writeTime = (time = 0): string =>
  new Date(time).toLocaleString("en-GB", {
    timeZone: "UTC",
    dateStyle: "medium",
    timeStyle: "short",
  });

/** Writes a temperature with a real minus sign. */
const writeDegrees = (celsius: number, decimals = 2): string =>
  `${formatFixed(celsius, decimals).replace("-", "−")}°C`;

const MeanKineticTemperatureCalculator = () => {
  const source = useDataSource();
  const [isTouched, setIsTouched] = useState(false);
  const [unit, setUnit] = useState<Unit>("c");
  const [column, setColumn] = useState<string>();
  const [condition, setCondition] = useState<string>("cold");
  const [energyText, setEnergyText] = useState("83.144");
  const [lowText, setLowText] = useState("2");
  const [highText, setHighText] = useState("8");

  const text = isTouched || source.text ? source.text : SAMPLE;
  /** The input box, showing the sample until something else is put in. */
  const shown = {
    ...source,
    text,
    setText: (next: string) => {
      setIsTouched(true);
      setColumn(undefined);
      source.setText(next);
    },
    loadFile: async (file: File) => {
      setIsTouched(true);
      setColumn(undefined);
      await source.loadFile(file);
    },
    clear: () => {
      setIsTouched(true);
      setColumn(undefined);
      source.clear();
    },
  };
  const energy = readNumber(energyText, { min: 10, max: 500 });
  const low = readNumber(lowText, { min: -273 });
  const high = readNumber(highText, { min: -273 });
  const stored = STORAGE.find(({ value }) => value === condition);
  const range = stored?.range ?? [low.value, high.value];
  const log = readLog(
    text,
    unit,
    column === undefined ? undefined : Number(column),
  );
  const { readings } = log;
  const temperatures = readings.map(({ celsius }) => celsius);
  const value = energy.value
    ? meanKinetic(temperatures, energy.value)
    : undefined;
  const isDated = isTimed(readings);
  const interval = isDated ? intervalOf(readings) : undefined;
  const span = isDated
    ? (readings[readings.length - 1].time ?? 0) - (readings[0].time ?? 0)
    : 0;
  const hours = stored?.hours ?? 24;
  const isLonger = isDated && span + (interval?.usual ?? 0) > hours * HOUR;
  const worst =
    isLonger && energy.value
      ? worstWindow(readings, hours, energy.value)
      : undefined;
  const lowest = temperatures.reduce((m, t) => Math.min(m, t), Infinity);
  const highest = temperatures.reduce((m, t) => Math.max(m, t), -Infinity);
  const mean =
    temperatures.reduce((sum, t) => sum + t, 0) / (temperatures.length || 1);
  const [from, to] = range;
  const outside =
    from !== undefined && to !== undefined
      ? outsideRange(readings, from, to)
      : undefined;
  // What goes beyond the permitted excursions, which are wider than the range for room temperature.
  const [floor, ceiling] = stored?.allowed ?? range;
  const beyond =
    floor !== undefined && ceiling !== undefined
      ? outsideRange(readings, floor, ceiling)
      : undefined;
  const cool = (outside?.below ?? 0) - (beyond?.below ?? 0);
  const judged = worst?.value ?? value;
  const windowName = hours === 24 ? "24 hours" : "30 days";

  const checks: Check[] = [];
  if (value !== undefined && judged !== undefined) {
    if (stored) {
      const isOver = judged > stored.limit;
      checks.push({
        level: isOver ? "missing" : "good",
        text: `MKT ${worst ? `of the worst ${windowName}` : "of the log"} is ${writeDegrees(judged)}, the limit is ${stored.limit}°C.`,
      });
      if (highest > stored.peak)
        checks.push({
          level: "missing",
          text: `The highest reading is above ${stored.peak}°C. MKT can't excuse that.`,
        });
      if (beyond && interval && beyond.longest * interval.usual > 24 * HOUR)
        checks.push({
          level: "missing",
          text: `It stayed above ${ceiling}°C for more than 24 hours at a stretch.`,
        });
    }
    if (beyond?.below)
      checks.push({
        level: "missing",
        text: `${writeCount(beyond.below)} below ${floor}°C. MKT hides cold, and freezing ruins many vaccines and injections.`,
      });
    if (cool > 0)
      checks.push({
        level: "advice",
        text: `${writeCount(cool)} between ${floor} and ${from}°C. The US Pharmacopeia permits that as an excursion. Record it.`,
      });
    if (outside?.above)
      checks.push({
        level: "advice",
        text: `${writeCount(outside.above)} above ${to}°C. That is an excursion to record and assess, whatever the MKT.`,
      });
    if (interval?.isUneven)
      checks.push({
        level: "advice",
        text: "The gaps between readings vary. MKT here counts each reading the same, so a gap or a denser stretch shifts it.",
      });
    if (log.skipped)
      checks.push({
        level: "advice",
        text: `Rows without a temperature that were left out: ${formatNumber(log.skipped)}.`,
      });
    if (!isDated && readings.length > 1)
      checks.push({
        level: "advice",
        text: `No times were found that run forward, so the ${windowName} window can't be checked. The result covers all readings.`,
      });
  }
  if (log.headingUnit && log.headingUnit !== unit)
    checks.unshift({
      level: "missing",
      text: `The heading says °${log.headingUnit.toUpperCase()}. Change the unit above.`,
    });
  if (log.isAmbiguous)
    checks.unshift({
      level: "missing",
      text: "Is 5,3 one number here? It was read as two columns. Write decimals with a point.",
    });

  return (
    <CalculatorLayout
      inputs={
        <>
          <DataInput
            source={shown}
            label="Temperature log"
            accept=".csv,.tsv,.txt,text/csv,text/plain"
            placeholder="Paste readings, or open the CSV file of your data logger"
            sample={SAMPLE}
            compact
          />
          <SegmentedControl
            label="Unit of the log"
            options={UNITS}
            value={unit}
            onChange={setUnit}
          />
          <div className="grid items-start gap-3 sm:grid-cols-2">
            {log.columns.length > 1 && (
              <SelectField
                label="Column with the temperature"
                value={String(log.column)}
                onChange={setColumn}
                options={log.columns.map(({ index, name }) => ({
                  value: String(index),
                  label: name,
                }))}
              />
            )}
            <SelectField
              label="Storage on the label"
              value={condition}
              onChange={setCondition}
              options={CONDITIONS}
            />
            {!stored && (
              <>
                <NumberField
                  label="Lowest"
                  value={lowText}
                  onChange={setLowText}
                  error={low.error}
                  suffix="°C"
                  allowNegative
                />
                <NumberField
                  label="Highest"
                  value={highText}
                  onChange={setHighText}
                  error={high.error}
                  suffix="°C"
                  allowNegative
                />
              </>
            )}
            <NumberField
              label="Activation energy"
              value={energyText}
              onChange={setEnergyText}
              error={energy.error}
              suffix="kJ"
              hint="Per mole. 83.144 is usual if the product has no value of its own"
            />
          </div>
        </>
      }
      results={
        value !== undefined ? (
          <>
            <ResultHero
              label={
                worst
                  ? `Highest MKT in ${windowName}`
                  : "Mean kinetic temperature"
              }
              value={writeDegrees(judged ?? value)}
              tone={
                checks.some(({ level }) => level === "missing")
                  ? "bad"
                  : stored && !outside?.above
                    ? "good"
                    : "default"
              }
              note={`From ${formatNumber(temperatures.length)} readings${isDated ? ` over ${writeSpan(span + (interval?.usual ?? 0))}` : ""}`}
            />
            <ResultRows
              rows={[
                ...(worst
                  ? [
                      {
                        label: "MKT of the whole log",
                        value: writeDegrees(value),
                        strong: true,
                      },
                      {
                        label: `Worst ${windowName} start`,
                        value: writeTime(readings[worst.from].time),
                      },
                    ]
                  : []),
                { label: "Plain average", value: writeDegrees(mean) },
                { label: "Lowest reading", value: writeDegrees(lowest, 1) },
                { label: "Highest reading", value: writeDegrees(highest, 1) },
                ...(outside
                  ? [
                      {
                        label: `Readings above ${to}°C`,
                        value: `${formatNumber(outside.above)}${interval && outside.longest ? `, up to ${writeSpan(outside.longest * interval.usual)} at a stretch` : ""}`,
                      },
                    ]
                  : []),
                ...(isDated
                  ? [
                      {
                        label: "Log starts",
                        value: writeTime(readings[0].time),
                      },
                      {
                        label: "Log ends",
                        value: writeTime(readings[readings.length - 1].time),
                      },
                    ]
                  : []),
              ]}
            />
            <CheckList checks={checks} />
            <p className="text-sm leading-relaxed text-muted">
              This helps you judge an excursion. It doesn&apos;t release a
              product. Ask the manufacturer or your quality unit.
            </p>
          </>
        ) : (
          <>
            <ResultEmpty>Paste readings or open a log</ResultEmpty>
            <CheckList checks={checks} />
          </>
        )
      }
    />
  );
};

export default MeanKineticTemperatureCalculator;
