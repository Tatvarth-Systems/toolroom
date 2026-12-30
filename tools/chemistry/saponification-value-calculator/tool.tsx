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
import { formatNumber, readNumber } from "@/lib/money";
import { AddRow, RowCard, useRows } from "@/tools/calculators/_kit/rows";

import { formatFigures, formatMass } from "../_kit/amounts";
import { ReadingsField, useReadings } from "../_kit/readings";
import { SafetyNote } from "../_kit/safety-note";
import { spreadOf } from "../_kit/statistics";
import { Steps } from "../_kit/steps";
import {
  alkaliFor,
  ALKALIS,
  alkaliToWeigh,
  averageMass,
  KOH,
  middleOf,
  OILS,
  saponificationValue,
  waterForLye,
  type AlkaliId,
} from "./logic";

type Mode = "titration" | "soap";

const MODES = [
  { value: "titration", label: "From a titration" },
  { value: "soap", label: "Alkali for soap" },
] as const;

type OilRow = { oil: string; grams: string; value?: string };

/** The values of one oil differ by about this much either way, so less superfat may leave free alkali. */
const LEAST_SUPERFAT = 4;

const OTHER = { value: "other", label: "Another oil or fat" };

/** Finds the usual saponification value of an oil as text; blank for one that isn't listed. */
const usualValue = (oil: string): string => {
  const found = OILS.find(({ value }) => value === oil);
  return found ? String(middleOf(found)) : "";
};

const SaponificationValueCalculator = () => {
  const [mode, setMode] = useState<Mode>("titration");
  const [alkali, setAlkali] = useState<AlkaliId>("naoh");
  const [typedPurity, setTypedPurity] = useState<string>();
  const { figure, clear } = useFigures(
    {
      normality: "0.5",
      blank: "24.60",
      acid: "0.4",
      superfat: "5",
      strength: "30",
    },
    { superfat: "5", strength: "30" },
  );
  const readings = useReadings([
    { first: "2.012", second: "11.05" },
    { first: "1.987", second: "11.20" },
  ]);
  const oils = useRows<OilRow>(
    [
      { oil: "coconut", grams: "300" },
      { oil: "palm", grams: "300" },
      { oil: "olive", grams: "400" },
    ],
    { oil: "groundnut", grams: "" },
    10,
  );

  const normality = figure("normality", { exclusiveMin: true, max: 5 });
  const blank = figure("blank", { exclusiveMin: true });
  const acid = figure("acid");
  const superfat = figure("superfat", { max: 50 });
  const strength = figure("strength", { min: 10, max: 50 });
  const purityText =
    typedPurity ??
    String(ALKALIS.find(({ value }) => value === alkali)!.purity);
  const purity = readNumber(purityText, { exclusiveMin: true, max: 100 });

  const solved = readings.read.flatMap(({ first, second }) => {
    if (!first.value || second.value === undefined) return [];
    if (!normality.number || !blank.number || second.value >= blank.number)
      return [];
    return [
      {
        grams: first.value,
        net: blank.number - second.value,
        value: saponificationValue(
          blank.number,
          second.value,
          normality.number,
          first.value,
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

  const read = oils.rows.map((row) => ({
    row,
    grams: readNumber(row.grams, { exclusiveMin: true }),
    text: row.value ?? usualValue(row.oil),
    value: readNumber(row.value ?? usualValue(row.oil), {
      exclusiveMin: true,
      max: 600,
    }),
  }));
  const weighed = read.flatMap(({ row, grams, value }) =>
    grams.value && value.value
      ? [{ oil: row.oil, grams: grams.value, value: value.value }]
      : [],
  );
  /** A row with only one of its two figures would drop out of the recipe unseen. */
  const isHalfTyped = read.some(
    ({ grams, value }) =>
      Boolean(grams.error || value.error) ||
      (grams.value !== undefined && value.value === undefined),
  );
  const pure = alkaliFor(weighed, alkali);
  const toWeigh =
    pure && !isHalfTyped && purity.value && superfat.number !== undefined
      ? alkaliToWeigh(pure, superfat.number, purity.value)
      : undefined;
  const water =
    toWeigh && strength.number
      ? waterForLye(toWeigh, strength.number)
      : undefined;
  const fat = weighed.reduce((sum, { grams }) => sum + grams, 0);
  const name = alkali === "naoh" ? "NaOH" : "KOH";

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
                  label="Strength of the acid"
                  {...normality.props}
                  suffix="N"
                  hint="Usually HCl of about 0.5 N"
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
                  hint="Acid used without a sample"
                />
              </div>
              <ReadingsField
                title="Readings"
                labels={["Sample", "Acid used"]}
                units={["g", "mL"]}
                readings={readings}
              />
              <NumberField
                label="Acid value (optional)"
                {...acid.props}
                hint="Gives the ester value as well"
              />
            </>
          ) : (
            <>
              <fieldset className="space-y-3">
                <legend className="mb-3 text-sm font-medium">
                  Oils and fats
                </legend>
                <ol className="space-y-3">
                  {read.map(({ row, grams, text, value }, index) => (
                    <RowCard
                      key={row.id}
                      title={`Oil ${index + 1}`}
                      onRemove={
                        oils.rows.length > 1
                          ? () => oils.remove(row.id)
                          : undefined
                      }
                    >
                      <div className="grid items-start gap-3 sm:grid-cols-3">
                        <SelectField
                          label="Oil"
                          value={row.oil}
                          onChange={(oil) =>
                            oils.change(row.id, { oil, value: undefined })
                          }
                          options={[...OILS, OTHER]}
                        />
                        <NumberField
                          label="Weight"
                          value={row.grams}
                          onChange={(next) =>
                            oils.change(row.id, { grams: next })
                          }
                          error={grams.error}
                          suffix="g"
                        />
                        <NumberField
                          label="SAP value"
                          value={text}
                          onChange={(next) =>
                            oils.change(row.id, { value: next })
                          }
                          error={value.error}
                          hint="mg KOH/g"
                        />
                      </div>
                    </RowCard>
                  ))}
                </ol>
                <AddRow disabled={oils.full} onClick={() => oils.add()}>
                  Add an oil
                </AddRow>
              </fieldset>
              <div className="grid items-start gap-3 sm:grid-cols-2">
                <SelectField
                  label="Alkali"
                  value={alkali}
                  onChange={(next) => {
                    setAlkali(next as AlkaliId);
                    setTypedPurity(undefined);
                  }}
                  options={ALKALIS}
                />
                <NumberField
                  label="Purity of the alkali"
                  value={purityText}
                  onChange={setTypedPurity}
                  error={purity.error}
                  suffix="%"
                  hint="From the label or its certificate"
                />
                <NumberField
                  label="Superfat"
                  {...superfat.props}
                  suffix="%"
                  hint="Oil that stays oil, so that no alkali is left"
                />
                <NumberField
                  label="Strength of the lye"
                  {...strength.props}
                  suffix="%"
                  hint="Alkali in alkali and water, by weight"
                />
              </div>
            </>
          )}
          <FigureActions
            onClear={() => {
              clear();
              readings.clear(2);
              oils.clear(1);
            }}
          />
        </>
      }
      results={
        mode === "titration" ? (
          spread ? (
            <>
              <ResultHero
                label="Saponification value"
                value={`${formatFigures(spread.mean, 4)} mg KOH/g`}
                note={
                  spread.count > 1
                    ? `Mean of ${spread.count} readings`
                    : "One reading"
                }
              />
              <ResultRows
                rows={[
                  ...(acid.number !== undefined && acid.number <= spread.mean
                    ? [
                        {
                          label: "Ester value",
                          value: formatFigures(spread.mean - acid.number, 4),
                        },
                      ]
                    : []),
                  {
                    label: "Average molar mass, if all triglyceride",
                    value: `${formatFigures(averageMass(spread.mean), 4)} g/mol`,
                  },
                  {
                    label: "Pure NaOH for 1 kg of the oil",
                    value: `${formatFigures(alkaliFor([{ grams: 1000, value: spread.mean }], "naoh"), 4)} g`,
                  },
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
            </>
          ) : (
            <ResultEmpty>
              Enter the blank, a weight and the acid used
            </ResultEmpty>
          )
        ) : toWeigh && water ? (
          <>
            <ResultHero
              label={`${name} to weigh`}
              value={formatMass(toWeigh, 4)}
              note={`For ${formatMass(fat, 4)} of oil at ${formatNumber(superfat.number ?? 0, 1)}% superfat`}
            />
            <ResultRows
              rows={[
                { label: "Water for the lye", value: formatMass(water, 4) },
                {
                  label: "Pure alkali for all the oil",
                  value: formatMass(pure, 4),
                },
                {
                  label: "Oil, water and alkali together",
                  value: formatMass(fat + water + toWeigh, 4),
                },
              ]}
            />
            {(superfat.number ?? 0) < LEAST_SUPERFAT && (
              <p role="alert" className="text-sm leading-relaxed text-danger">
                Below {LEAST_SUPERFAT}% there is little room for an oil whose
                real value is lower. Free alkali may be left, which burns skin.
              </p>
            )}
            <SafetyNote>
              Lye burns skin and can blind. Wear goggles, gloves and long
              sleeves. Always add the alkali to cold water in small amounts,
              never water to the alkali, and don&apos;t use aluminium pots.
            </SafetyNote>
          </>
        ) : (
          <ResultEmpty>
            Enter a weight and a SAP value for every oil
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
                    head={["No.", "Sample", "Blank less sample", "SAP value"]}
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
                      label: "Saponification value, first reading",
                      sum: `${formatFigures(one.net)} mL × ${formatNumber(normality.number ?? 0, 4)} N × ${KOH} ÷ ${formatFigures(one.grams, 6)} g`,
                      result: formatFigures(one.value, 5),
                    },
                  ]}
                />
              </div>
            )
          : toWeigh &&
            water && (
              <div className="space-y-5">
                <Steps
                  title="How to make the lye"
                  steps={[
                    `Weigh ${formatMass(water, 4)} of cold water into a heatproof plastic or steel jug.`,
                    `Weigh ${formatMass(toWeigh, 4)} of ${name} in a separate dry cup.`,
                    "Add the alkali to the water bit by bit in fresh air, and stir. It gets very hot.",
                    "Let it cool before you add it to the oils.",
                  ]}
                />
                <Working
                  steps={[
                    ...weighed.map(({ oil, grams, value }, index) => ({
                      label: `Oil ${index + 1}, ${([...OILS, OTHER].find((entry) => entry.value === oil) ?? OTHER).label.toLowerCase()}`,
                      sum: `${formatFigures(grams)} g × ${formatNumber(value, 2)} ÷ 1000${alkali === "naoh" ? " × 39.997 ÷ 56.106" : ""}`,
                      result: `${formatFigures(alkaliFor([{ grams, value }], alkali), 4)} g`,
                    })),
                    {
                      label: "Less the superfat, over the purity",
                      sum: `${formatFigures(pure, 4)} g × ${formatNumber(100 - (superfat.number ?? 0), 2)}% ÷ ${formatNumber(purity.value ?? 0, 2)}%`,
                      result: `${formatFigures(toWeigh, 4)} g`,
                    },
                  ]}
                />
              </div>
            )
      }
    />
  );
};

export default SaponificationValueCalculator;
