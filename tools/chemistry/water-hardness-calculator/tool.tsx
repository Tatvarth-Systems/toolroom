"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import { formatFigures } from "../_kit/amounts";
import {
  byTitration,
  CALCIUM_FACTOR,
  classOf,
  HARDNESS_UNITS,
  MAGNESIUM_FACTOR,
  splitHardness,
  toCarbonate,
  type HardnessUnit,
} from "./logic";

type Mode = "ions" | "titration" | "convert";

const MODES = [
  { value: "ions", label: "Calcium and magnesium" },
  { value: "titration", label: "EDTA titration" },
  { value: "convert", label: "Convert units" },
] as const;

/** Writes a hardness in mg/L with one decimal at most. */
const write = (value: number): string => formatNumber(value, 1);

const WaterHardnessCalculator = () => {
  const [mode, setMode] = useState<Mode>("ions");
  const [unit, setUnit] = useState<HardnessUnit>("dh");
  const { figure, clear } = useFigures(
    {
      calcium: "62",
      magnesium: "18",
      strength: "0.01",
      sample: "50",
      titre: "11.45",
      blank: "",
      second: "7.75",
      hardness: "15",
      alkalinity: "190",
    },
    { strength: "0.01", sample: "50" },
  );
  const calcium = figure("calcium");
  const magnesium = figure("magnesium");
  const strength = figure("strength", { exclusiveMin: true });
  const sample = figure("sample", { exclusiveMin: true });
  const titre = figure("titre");
  const blank = figure("blank");
  const second = figure("second");
  const hardness = figure("hardness");
  const alkalinity = figure("alkalinity");

  const isBlankHigh =
    titre.number !== undefined &&
    blank.number !== undefined &&
    blank.number > Math.min(titre.number, second.number ?? Infinity);
  const isSecondHigh =
    titre.number !== undefined &&
    second.number !== undefined &&
    second.number > titre.number;

  /** Turns a titre into hardness; undefined while something is missing. */
  const titrate = (value?: number) =>
    value === undefined ||
    !strength.number ||
    !sample.number ||
    blank.error ||
    isBlankHigh
      ? undefined
      : byTitration(
          value - (blank.number ?? 0),
          strength.number,
          sample.number,
        );

  /** Gathers the total, and both parts where they are known. */
  const solve = (): {
    total?: number;
    calcium?: number;
    magnesium?: number;
  } => {
    if (mode === "convert")
      return hardness.number === undefined
        ? {}
        : { total: toCarbonate(hardness.number, unit) };
    if (mode === "titration") {
      const total = titrate(titre.number);
      const part = isSecondHigh ? undefined : titrate(second.number);
      return total === undefined
        ? {}
        : {
            total,
            calcium: part,
            magnesium: part === undefined ? undefined : total - part,
          };
    }
    if (calcium.number === undefined || magnesium.number === undefined)
      return {};
    const parts = {
      calcium: calcium.number * CALCIUM_FACTOR,
      magnesium: magnesium.number * MAGNESIUM_FACTOR,
    };
    return { ...parts, total: parts.calcium + parts.magnesium };
  };
  const { total, ...parts } = solve();
  const split =
    total !== undefined && alkalinity.number !== undefined
      ? splitHardness(total, alkalinity.number)
      : undefined;
  const from = HARDNESS_UNITS.find(({ value }) => value === unit)!;

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What you have"
            options={MODES}
            value={mode}
            onChange={setMode}
            className="flex-wrap"
          />
          {mode === "ions" && (
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Calcium, as Ca"
                {...calcium.props}
                suffix="mg/L"
              />
              <NumberField
                label="Magnesium, as Mg"
                {...magnesium.props}
                suffix="mg/L"
              />
            </div>
          )}
          {mode === "titration" && (
            <>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                <NumberField
                  label="Strength of the EDTA"
                  {...strength.props}
                  suffix="M"
                />
                <NumberField
                  label="Water sample"
                  {...sample.props}
                  suffix="mL"
                />
                <NumberField
                  label="EDTA used, total hardness"
                  {...titre.props}
                  suffix="mL"
                  hint="At pH 10, with Eriochrome Black T"
                />
                <NumberField
                  label="Blank (optional)"
                  {...blank.props}
                  error={
                    blank.error ??
                    (isBlankHigh
                      ? "Has to be smaller than the titres"
                      : undefined)
                  }
                  suffix="mL"
                />
              </div>
              <NumberField
                label="EDTA used, calcium only (optional)"
                {...second.props}
                error={
                  second.error ??
                  (isSecondHigh
                    ? "Can't be more than for the total hardness"
                    : undefined)
                }
                suffix="mL"
                hint="Same sample size, above pH 12 where magnesium drops out"
              />
            </>
          )}
          {mode === "convert" && (
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField label="Hardness" {...hardness.props} />
              <SelectField
                label="Unit"
                value={unit}
                onChange={(value) => setUnit(value as HardnessUnit)}
                options={HARDNESS_UNITS}
              />
            </div>
          )}
          {mode !== "convert" && (
            <NumberField
              label="Alkalinity (optional)"
              {...alkalinity.props}
              suffix="mg/L"
              hint="As CaCO₃. Tells how much of the hardness boiling can remove"
            />
          )}
          <FigureActions onClear={clear} />
        </>
      }
      results={
        total !== undefined ? (
          <>
            <ResultHero
              label="Total hardness"
              value={`${write(total)} mg/L`}
              note={`as CaCO₃. ${classOf(total)} water`}
            />
            <ResultRows
              rows={HARDNESS_UNITS.slice(1).map(({ label, size }) => ({
                label,
                value: formatNumber(total / size, 2),
              }))}
            />
            <ResultRows
              rows={[
                ...(parts.calcium !== undefined && parts.magnesium !== undefined
                  ? [
                      {
                        label: "Calcium hardness",
                        value: `${write(parts.calcium)} mg/L`,
                      },
                      {
                        label: "Magnesium hardness",
                        value: `${write(parts.magnesium)} mg/L`,
                      },
                    ]
                  : []),
                ...(mode === "titration" && parts.calcium !== undefined
                  ? [
                      {
                        label: "Calcium, as Ca",
                        value: `${write(parts.calcium / CALCIUM_FACTOR)} mg/L`,
                      },
                      {
                        label: "Magnesium, as Mg",
                        value: `${write((parts.magnesium ?? 0) / MAGNESIUM_FACTOR)} mg/L`,
                      },
                    ]
                  : []),
                ...(split && mode !== "convert"
                  ? [
                      {
                        label: "Temporary (carbonate) hardness",
                        value: `${write(split.carbonate)} mg/L`,
                      },
                      {
                        label: "Permanent hardness",
                        value: `${write(split.other)} mg/L`,
                      },
                    ]
                  : []),
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            {mode === "ions"
              ? "Enter calcium and magnesium to see the hardness"
              : mode === "titration"
                ? "Enter the EDTA used to see the hardness"
                : "Enter a hardness to convert it"}
          </ResultEmpty>
        )
      }
      working={
        total !== undefined && (
          <Working
            steps={
              mode === "ions"
                ? [
                    {
                      label: "Calcium as CaCO₃",
                      sum: `${formatFigures(calcium.number ?? 0)} × ${formatNumber(CALCIUM_FACTOR, 3)}`,
                      result: `${write(parts.calcium ?? 0)} mg/L`,
                    },
                    {
                      label: "Magnesium as CaCO₃",
                      sum: `${formatFigures(magnesium.number ?? 0)} × ${formatNumber(MAGNESIUM_FACTOR, 3)}`,
                      result: `${write(parts.magnesium ?? 0)} mg/L`,
                    },
                    {
                      label: "Total hardness",
                      sum: `${write(parts.calcium ?? 0)} + ${write(parts.magnesium ?? 0)}`,
                      result: `${write(total)} mg/L`,
                    },
                  ]
                : mode === "titration"
                  ? [
                      {
                        label: "EDTA that reacted",
                        sum: `${formatNumber(titre.number ?? 0, 3)} − ${formatNumber(blank.number ?? 0, 3)} mL`,
                        result: `${formatNumber((titre.number ?? 0) - (blank.number ?? 0), 3)} mL`,
                      },
                      {
                        label: "Total hardness",
                        sum: `${formatNumber((titre.number ?? 0) - (blank.number ?? 0), 3)} mL × ${formatNumber(strength.number ?? 0, 5)} M × 100.086 × 1000 ÷ ${formatNumber(sample.number ?? 0, 2)} mL`,
                        result: `${write(total)} mg/L`,
                      },
                    ]
                  : [
                      {
                        label: `From ${from.label}`,
                        sum: `${formatFigures(hardness.number ?? 0)} × ${formatNumber(from.size, 3)}`,
                        result: `${write(total)} mg/L as CaCO₃`,
                      },
                    ]
            }
          />
        )
      }
    />
  );
};

export default WaterHardnessCalculator;
