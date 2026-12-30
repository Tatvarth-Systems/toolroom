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
import { formatNumber } from "@/lib/money";

import { formatFigures } from "../_kit/amounts";
import { ReadingsField, useReadings } from "../_kit/readings";
import { SafetyNote } from "../_kit/safety-note";
import { spreadOf } from "../_kit/statistics";
import {
  equivalentWeight,
  hydroxylPercent,
  hydroxylValue,
  isocyanateParts,
  KOH,
  NCO,
} from "./logic";

type Mode = "titration" | "isocyanate";

const MODES = [
  { value: "titration", label: "From a titration" },
  { value: "isocyanate", label: "Isocyanate needed" },
] as const;

const HydroxylValueCalculator = () => {
  const [mode, setMode] = useState<Mode>("titration");
  const { figure, clear } = useFigures(
    {
      normality: "0.5",
      blank: "45.20",
      acid: "1.2",
      groups: "2",
      hydroxyl: "112",
      resinAcid: "",
      water: "",
      nco: "31",
      index: "105",
      batch: "100",
    },
    { index: "100", batch: "100" },
  );
  const readings = useReadings([
    { first: "5.021", second: "25.35" },
    { first: "4.987", second: "25.55" },
  ]);

  const normality = figure("normality", { exclusiveMin: true, max: 5 });
  const blank = figure("blank", { exclusiveMin: true });
  const acid = figure("acid");
  const groups = figure("groups", { min: 1, max: 20 });
  const hydroxyl = figure("hydroxyl", { exclusiveMin: true, max: 4000 });
  const resinAcid = figure("resinAcid");
  const water = figure("water", { max: 100 });
  const nco = figure("nco", { exclusiveMin: true, max: 60 });
  const index = figure("index", { exclusiveMin: true, max: 1000 });
  const batch = figure("batch", { exclusiveMin: true });

  const solved = readings.read.flatMap(({ first, second }) => {
    if (!first.value || second.value === undefined || acid.error) return [];
    if (!normality.number || !blank.number || second.value >= blank.number)
      return [];
    return [
      {
        grams: first.value,
        net: blank.number - second.value,
        value: hydroxylValue(
          blank.number,
          second.value,
          normality.number,
          first.value,
          acid.number,
        ),
      },
    ];
  });
  const isBlankLow = readings.read.some(
    ({ second }) =>
      second.value !== undefined &&
      blank.number !== undefined &&
      second.value >= blank.number,
  );
  const spread = spreadOf(solved.map(({ value }) => value));
  const one = solved[0];

  const need =
    hydroxyl.number &&
    nco.number &&
    index.number &&
    !resinAcid.error &&
    !water.error
      ? isocyanateParts({
          hydroxyl: hydroxyl.number,
          acid: resinAcid.number,
          water: water.number,
          nco: nco.number,
          index: index.number,
        })
      : undefined;
  const total = (hydroxyl.number ?? 0) + (resinAcid.number ?? 0);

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
              <div className="grid items-start gap-3 sm:grid-cols-2">
                <NumberField
                  label="Strength of the KOH or NaOH"
                  {...normality.props}
                  suffix="N"
                />
                <NumberField
                  label="Blank"
                  {...blank.props}
                  error={
                    blank.error ??
                    (isBlankLow
                      ? "The blank has to be larger than the readings"
                      : undefined)
                  }
                  suffix="mL"
                  hint="Reagent without a sample"
                />
              </div>
              <ReadingsField
                title="Readings"
                labels={["Sample", "Alkali used"]}
                units={["g", "mL"]}
                readings={readings}
              />
              <div className="grid items-start gap-3 sm:grid-cols-2">
                <NumberField
                  label="Acid value (optional)"
                  {...acid.props}
                  hint="mg KOH/g, added to the result"
                />
                <NumberField
                  label="Hydroxyl groups (optional)"
                  {...groups.props}
                  hint="In each molecule: 2 for a diol, 3 for a triol"
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                <NumberField
                  label="Hydroxyl value"
                  {...hydroxyl.props}
                  hint="Of the polyol or the blend, mg KOH/g"
                />
                <NumberField
                  label="Acid value (optional)"
                  {...resinAcid.props}
                  hint="Acid groups use up isocyanate too"
                />
                <NumberField
                  label="Water (optional)"
                  {...water.props}
                  suffix="parts"
                  hint="For 100 parts of polyol"
                />
                <NumberField
                  label="NCO content"
                  {...nco.props}
                  suffix="%"
                  hint="Of the isocyanate, from its certificate"
                />
                <NumberField
                  label="Index"
                  {...index.props}
                  hint="100 is the exact amount"
                />
                <NumberField
                  label="Polyol in the batch"
                  {...batch.props}
                  suffix="kg"
                />
              </div>
            </>
          )}
          <FigureActions
            onClear={() => {
              clear();
              readings.clear(2);
            }}
          />
        </>
      }
      results={
        mode === "titration" ? (
          spread ? (
            <>
              <ResultHero
                label="Hydroxyl value"
                value={`${formatFigures(spread.mean, 4)} mg KOH/g`}
                note={
                  spread.count > 1
                    ? `Mean of ${spread.count} readings`
                    : "One reading"
                }
              />
              <ResultRows
                rows={[
                  {
                    label: "Equivalent weight",
                    value: `${formatFigures(equivalentWeight(spread.mean), 4)} g/eq`,
                  },
                  {
                    label: "Hydroxyl groups by weight",
                    value: `${formatFigures(hydroxylPercent(spread.mean), 3)}%`,
                  },
                  ...(groups.number
                    ? [
                        {
                          label: `Molar mass with ${formatNumber(groups.number, 2)} groups`,
                          value: `${formatFigures(equivalentWeight(spread.mean) * groups.number, 4)} g/mol`,
                        },
                      ]
                    : []),
                  ...(spread.deviation === undefined
                    ? []
                    : [
                        {
                          label: "Standard deviation",
                          value: formatFigures(spread.deviation, 2),
                        },
                        {
                          label: "Relative (RSD)",
                          value: `${formatNumber(spread.relative ?? 0, 2)}%`,
                        },
                      ]),
                ]}
              />
              {acid.number === undefined && (
                <p className="text-sm leading-relaxed text-muted">
                  Without the acid value the result is too low for a resin that
                  contains free acid.
                </p>
              )}
            </>
          ) : (
            <ResultEmpty>
              Enter the blank, a weight and the alkali used
            </ResultEmpty>
          )
        ) : need && batch.number ? (
          <>
            <ResultHero
              label="Isocyanate needed"
              value={`${formatFigures((need.parts * batch.number) / 100, 4)} kg`}
              note={`For ${formatFigures(batch.number)} kg of polyol at index ${formatNumber(index.number ?? 0, 1)}`}
            />
            <ResultRows
              rows={[
                {
                  label: "For 100 parts of polyol",
                  value: `${formatFigures(need.parts, 4)} parts`,
                },
                {
                  label: "Equivalent weight of the polyol",
                  value: `${formatFigures(equivalentWeight(total), 4)} g/eq`,
                },
                {
                  label: "Equivalent weight of the isocyanate",
                  value: `${formatFigures(need.weight, 4)} g/eq`,
                },
                ...(water.number
                  ? [
                      {
                        label: "Water to add",
                        value: `${formatFigures((water.number * batch.number) / 100, 4)} kg`,
                      },
                    ]
                  : []),
              ]}
            />
            <SafetyNote>
              Isocyanates can cause asthma that stays for life. Work with
              extraction and the mask and gloves that the safety data sheet
              names. Never close a drum that water got into: it can burst.
            </SafetyNote>
          </>
        ) : (
          <ResultEmpty>
            Enter the hydroxyl value, the NCO content and the index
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
                    head={["No.", "Sample", "Blank less sample", "OH value"]}
                    rows={solved.map((reading, line) => [
                      String(line + 1),
                      `${formatFigures(reading.grams, 6)} g`,
                      `${formatFigures(reading.net)} mL`,
                      formatFigures(reading.value, 4),
                    ])}
                  />
                )}
                <Working
                  steps={[
                    {
                      label: "Hydroxyl value, first reading",
                      sum: `${formatFigures(one.net)} mL × ${formatNumber(normality.number ?? 0, 4)} N × ${KOH} ÷ ${formatFigures(one.grams, 6)} g${acid.number ? ` + ${formatNumber(acid.number, 3)}` : ""}`,
                      result: formatFigures(one.value, 5),
                    },
                    {
                      label: "Equivalent weight, first reading",
                      sum: `56,100 ÷ ${formatFigures(one.value, 5)}`,
                      result: `${formatFigures(equivalentWeight(one.value), 4)} g/eq`,
                    },
                  ]}
                />
              </div>
            )
          : need && (
              <Working
                steps={[
                  {
                    label: "Reactive groups in 100 parts of polyol",
                    sum: `${formatNumber(total, 3)} ÷ 561${water.number ? ` + ${formatNumber(water.number, 3)} ÷ 9` : ""}`,
                    result: `${formatFigures(need.equivalents, 4)} eq`,
                  },
                  {
                    label: "Equivalent weight of the isocyanate",
                    sum: `${formatNumber(NCO)} ÷ ${formatNumber(nco.number ?? 0, 3)}`,
                    result: `${formatFigures(need.weight, 4)} g/eq`,
                  },
                  {
                    label: "Parts for 100 parts of polyol",
                    sum: `${formatFigures(need.equivalents, 4)} × ${formatFigures(need.weight, 4)} × ${formatNumber(index.number ?? 0, 2)} ÷ 100`,
                    result: formatFigures(need.parts, 4),
                  },
                ]}
              />
            )
      }
    />
  );
};

export default HydroxylValueCalculator;
