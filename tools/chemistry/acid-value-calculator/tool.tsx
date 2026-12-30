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
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";

import { formatFigures } from "../_kit/amounts";
import { ReadingsField, useReadings } from "../_kit/readings";
import { spreadOf } from "../_kit/statistics";
import {
  acidValue,
  causticPerTonne,
  FATTY_ACIDS,
  KOH,
  toAcidValue,
  toFreeFattyAcid,
  type FattyAcidId,
} from "./logic";

type Mode = "titration" | "convert";

const MODES = [
  { value: "titration", label: "From a titration" },
  { value: "convert", label: "Convert a value" },
] as const;

const GIVEN = [
  { value: "acid", label: "Acid value, mg KOH/g" },
  { value: "free", label: "Free fatty acid, %" },
] as const;

const AcidValueCalculator = () => {
  const [mode, setMode] = useState<Mode>("titration");
  const [given, setGiven] = useState<"acid" | "free">("free");
  const [fattyAcid, setFattyAcid] = useState<FattyAcidId>("oleic");
  const { figure, clear } = useFigures({
    normality: "0.1",
    blank: "0.05",
    known: "0.5",
    limit: "",
  });
  const readings = useReadings([
    { first: "10.02", second: "1.85" },
    { first: "10.11", second: "1.90" },
  ]);

  const normality = figure("normality", { exclusiveMin: true, max: 5 });
  const blank = figure("blank");
  const known = figure("known");
  const limit = figure("limit", { exclusiveMin: true });
  const { factor, label } = FATTY_ACIDS.find(
    ({ value }) => value === fattyAcid,
  )!;
  const acidName = label.replace(/ \(.*/, "").toLowerCase();

  const solved = readings.read.flatMap(({ first, second }) => {
    if (!first.value || second.value === undefined) return [];
    if (!normality.number || blank.error) return [];
    const net = second.value - (blank.number ?? 0);
    return net < 0
      ? []
      : [
          {
            grams: first.value,
            net,
            value: acidValue(net, normality.number, first.value),
          },
        ];
  });
  const isBlankHigh = readings.read.some(
    ({ second }) =>
      second.value !== undefined &&
      blank.number !== undefined &&
      second.value < blank.number,
  );
  const spread = spreadOf(solved.map(({ value }) => value));
  const one = solved[0];
  const value =
    mode === "titration"
      ? spread?.mean
      : known.number !== undefined
        ? given === "acid"
          ? known.number
          : toAcidValue(known.number, factor)
        : undefined;
  const free = value === undefined ? undefined : toFreeFattyAcid(value, factor);
  const isOver = Boolean(limit.number && value && value > limit.number);
  const isFreeAsked = mode === "convert" && given === "acid";

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What to work out"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          {mode === "titration" ? (
            <>
              <NumberField
                label="Strength of the KOH or NaOH"
                {...normality.props}
                suffix="N"
                hint="From your standardisation, such as 0.0987"
              />
              <ReadingsField
                title="Readings"
                labels={["Sample", "Alkali used"]}
                units={["g", "mL"]}
                readings={readings}
              />
              <NumberField
                label="Blank (optional)"
                {...blank.props}
                error={
                  blank.error ??
                  (isBlankHigh
                    ? "The blank has to be smaller than the readings"
                    : undefined)
                }
                suffix="mL"
                hint="What the solvent uses without a sample"
              />
            </>
          ) : (
            <>
              <SelectField
                label="You have"
                value={given}
                onChange={(next) => setGiven(next as "acid" | "free")}
                options={GIVEN}
              />
              <NumberField
                label={given === "acid" ? "Acid value" : "Free fatty acid"}
                {...known.props}
                suffix={given === "acid" ? undefined : "%"}
              />
            </>
          )}
          <SelectField
            label="Give free fatty acid as"
            value={fattyAcid}
            onChange={(next) => setFattyAcid(next as FattyAcidId)}
            options={FATTY_ACIDS}
            hint="For mineral oils, resins and solvents only the acid value counts"
          />
          <NumberField
            label="Highest acid value allowed (optional)"
            {...limit.props}
            hint="From your specification, in mg KOH/g"
          />
          <FigureActions
            onClear={() => {
              clear();
              readings.clear(2);
            }}
          />
        </>
      }
      results={
        value !== undefined && free !== undefined ? (
          <>
            <ResultHero
              label={
                isFreeAsked ? `Free fatty acid, as ${acidName}` : "Acid value"
              }
              value={
                isFreeAsked
                  ? `${formatFigures(free, 3)}%`
                  : `${formatFigures(value, 3)} mg KOH/g`
              }
              tone={limit.number ? (isOver ? "bad" : "good") : "default"}
              note={
                limit.number
                  ? isOver
                    ? `Over your acid value limit of ${formatNumber(limit.number, 3)}`
                    : `Within your acid value limit of ${formatNumber(limit.number, 3)}`
                  : mode === "titration" && spread && spread.count > 1
                    ? `Mean of ${spread.count} readings`
                    : undefined
              }
            />
            <ResultRows
              rows={[
                isFreeAsked
                  ? {
                      label: "Acid value",
                      value: `${formatFigures(value, 4)} mg KOH/g`,
                    }
                  : {
                      label: `Free fatty acid, as ${acidName}`,
                      value: `${formatFigures(free, 3)}%`,
                    },
                {
                  label: "Pure caustic soda to neutralise 1 tonne",
                  value: `${formatFigures(causticPerTonne(value), 3)} kg`,
                },
                ...(mode === "titration" && spread?.deviation !== undefined
                  ? [
                      {
                        label: "Standard deviation",
                        value: formatFigures(spread.deviation, 2),
                      },
                      {
                        label: "Relative (RSD)",
                        value: `${formatNumber(spread.relative ?? 0, 2)}%`,
                      },
                    ]
                  : []),
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            {mode === "titration"
              ? "Enter a weight and the mL used to see the acid value"
              : "Enter a value to convert it"}
          </ResultEmpty>
        )
      }
      working={
        mode === "titration"
          ? one && (
              <div className="space-y-5">
                {solved.length > 1 && (
                  <FigureTable
                    caption="Every reading"
                    head={["No.", "Sample", "Less the blank", "Acid value"]}
                    rows={solved.map((reading, index) => [
                      String(index + 1),
                      `${formatFigures(reading.grams, 6)} g`,
                      `${formatFigures(reading.net)} mL`,
                      formatFigures(reading.value, 4),
                    ])}
                  />
                )}
                <Working
                  steps={[
                    {
                      label: "Acid value, first reading",
                      sum: `${formatFigures(one.net)} mL × ${formatNumber(normality.number ?? 0, 4)} N × ${KOH} ÷ ${formatFigures(one.grams, 6)} g`,
                      result: formatFigures(one.value, 4),
                    },
                    {
                      label: `Free fatty acid as ${acidName}, first reading`,
                      sum: `${formatFigures(one.value, 4)} × ${factor} ÷ ${KOH}`,
                      result: `${formatFigures(toFreeFattyAcid(one.value, factor), 4)}%`,
                    },
                  ]}
                />
              </div>
            )
          : value !== undefined &&
            free !== undefined && (
              <Working
                steps={[
                  given === "acid"
                    ? {
                        label: `Free fatty acid as ${acidName}`,
                        sum: `${formatFigures(value, 4)} × ${factor} ÷ ${KOH}`,
                        result: `${formatFigures(free, 4)}%`,
                      }
                    : {
                        label: "Acid value",
                        sum: `${formatFigures(free, 4)}% × ${KOH} ÷ ${factor}`,
                        result: formatFigures(value, 4),
                      },
                ]}
              />
            )
      }
    />
  );
};

export default AcidValueCalculator;
