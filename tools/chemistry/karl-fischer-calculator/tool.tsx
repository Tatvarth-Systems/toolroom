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

import { formatFigures, formatFixed } from "../_kit/amounts";
import { ReadingsField, useReadings } from "../_kit/readings";
import { spreadOf } from "../_kit/statistics";
import {
  CHARGE_PER_MICROGRAM,
  chargeToWater,
  reagentTitre,
  WATER_STANDARDS,
  waterByCharge,
  waterByVolume,
} from "./logic";

type Mode = "volumetric" | "coulometric" | "titre";

const MODES = [
  { value: "volumetric", label: "Volumetric" },
  { value: "coulometric", label: "Coulometric" },
  { value: "titre", label: "Titre of the reagent" },
] as const;

const DISPLAYS = [
  { value: "water", label: "µg of water" },
  { value: "charge", label: "Charge, in mC" },
] as const;

const KarlFischerCalculator = () => {
  const [mode, setMode] = useState<Mode>("volumetric");
  const [display, setDisplay] = useState<"water" | "charge">("water");
  const [standardId, setStandardId] = useState("tartrate");
  const [certified, setCertified] = useState<string>();
  const { figure, clear } = useFigures({ titre: "5.02", blank: "" });
  const byVolume = useReadings([
    { first: "5.214", second: "2.36" },
    { first: "5.087", second: "2.29" },
  ]);
  const byCharge = useReadings([
    { first: "4.812", second: "412.5" },
    { first: "4.905", second: "421.8" },
  ]);
  const standards = useReadings([
    { first: "0.1021", second: "3.19" },
    { first: "0.0987", second: "3.08" },
    { first: "0.1043", second: "3.25" },
  ]);

  const standard =
    WATER_STANDARDS.find(({ value }) => value === standardId) ??
    WATER_STANDARDS[0];
  const titre = figure("titre", { exclusiveMin: true });
  const blank = figure("blank");
  const typedPercent = certified ?? String(standard.percent);
  const percent = Number(typedPercent);
  const isPercentWrong = !(percent > 0 && percent <= 100);
  const readings =
    mode === "volumetric"
      ? byVolume
      : mode === "coulometric"
        ? byCharge
        : standards;
  const isCharge = mode === "coulometric" && display === "charge";
  const unit = mode !== "coulometric" ? "mL" : isCharge ? "mC" : "µg";

  /** Works out one reading; undefined while something is missing. */
  const solve = (grams?: number, reading?: number) => {
    if (!grams || reading === undefined || blank.error) return undefined;
    const net = reading - (blank.number ?? 0);
    if (net < 0 || (mode === "titre" && !net)) return undefined;
    if (mode === "titre")
      return isPercentWrong
        ? undefined
        : { grams, net, value: reagentTitre(grams, percent, net) };
    if (mode === "volumetric")
      return titre.number
        ? { grams, net, value: waterByVolume(net, titre.number, grams) }
        : undefined;
    return {
      grams,
      net,
      value: waterByCharge(isCharge ? chargeToWater(net) : net, grams),
    };
  };
  const solved = readings.read.flatMap(({ first, second }) => {
    const result = solve(first.value, second.value);
    return result ? [result] : [];
  });
  const isBlankHigh = readings.read.some(
    ({ second }) =>
      second.value !== undefined &&
      blank.number !== undefined &&
      second.value < blank.number,
  );
  const spread = spreadOf(solved.map(({ value }) => value));
  const one = solved[0];

  /** Writes water as percent when there is plenty of it, else in mg/kg. */
  const write = (value: number): string =>
    mode === "titre"
      ? `${formatFixed(value, 3)} mg/mL`
      : (spread?.mean ?? value) >= 1000
        ? `${formatFigures(value / 10_000, 4)}%`
        : `${formatFigures(value, 4)} mg/kg`;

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
          {mode === "volumetric" && (
            <NumberField
              label="Titre of the reagent"
              {...titre.props}
              suffix="mg/mL"
              hint="Milligrams of water for each mL. Check it daily"
            />
          )}
          {mode === "coulometric" && (
            <SelectField
              label="The instrument shows"
              value={display}
              onChange={(value) => setDisplay(value as "water" | "charge")}
              options={DISPLAYS}
            />
          )}
          {mode === "titre" && (
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <SelectField
                label="Checked with"
                value={standardId}
                onChange={(value) => {
                  setStandardId(value);
                  setCertified(undefined);
                }}
                options={WATER_STANDARDS.map(({ value, label }) => ({
                  value,
                  label,
                }))}
              />
              <NumberField
                label="Water in it"
                value={typedPercent}
                onChange={setCertified}
                error={
                  isPercentWrong ? "Enter more than 0 and up to 100" : undefined
                }
                suffix="%"
                hint="From its certificate"
              />
            </div>
          )}
          <ReadingsField
            key={mode}
            title="Readings"
            labels={[
              mode === "titre" ? "Weight" : "Sample",
              mode === "coulometric" ? "Reading" : "Used",
            ]}
            units={["g", unit]}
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
            suffix={unit}
            hint="Drift, or water from the solvent you dissolved the sample in"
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
        spread && one ? (
          <>
            <ResultHero
              label={mode === "titre" ? "Titre" : "Water content"}
              value={write(spread.mean)}
              note={
                spread.count > 1
                  ? `Mean of ${spread.count} readings`
                  : "One reading"
              }
            />
            <ResultRows
              rows={[
                ...(mode === "titre"
                  ? []
                  : [
                      {
                        label: "In mg/kg (ppm)",
                        value: formatFigures(spread.mean, 4),
                      },
                      {
                        label: "In percent",
                        value: `${formatFigures(spread.mean / 10_000, 4)}%`,
                      },
                    ]),
                ...(spread.deviation === undefined
                  ? []
                  : [
                      {
                        label: "Standard deviation",
                        value: write(spread.deviation),
                      },
                      {
                        label: "Relative (RSD)",
                        value: `${formatNumber(spread.relative ?? 0, 2)}%`,
                      },
                    ]),
              ]}
            />
            {mode === "volumetric" && spread.mean < 500 && (
              <p className="text-sm leading-relaxed text-muted">
                Below about 500 mg/kg the coulometric way is more exact.
              </p>
            )}
          </>
        ) : (
          <ResultEmpty>
            Enter a weight and a reading to see the water content
          </ResultEmpty>
        )
      }
      working={
        one && (
          <div className="space-y-5">
            {solved.length > 1 && (
              <FigureTable
                caption="Every reading"
                head={["No.", "Weight", "Less the blank", "Result"]}
                rows={solved.map(({ grams, net, value }, index) => [
                  String(index + 1),
                  `${formatFigures(grams, 6)} g`,
                  `${formatFigures(net)} ${unit}`,
                  write(value),
                ])}
              />
            )}
            <Working
              steps={
                mode === "titre"
                  ? [
                      {
                        label: "Water weighed in, first reading",
                        sum: `${formatFigures(one.grams, 6)} g × 1000 × ${formatNumber(percent, 3)}%`,
                        result: `${formatFigures(one.grams * percent * 10)} mg`,
                      },
                      {
                        label: "Titre",
                        sum: `${formatFigures(one.grams * percent * 10)} mg ÷ ${formatNumber(one.net, 3)} mL`,
                        result: write(one.value),
                      },
                    ]
                  : [
                      mode === "volumetric"
                        ? {
                            label: "Water found, first reading",
                            sum: `${formatNumber(one.net, 3)} mL × ${formatNumber(titre.number ?? 0, 4)} mg/mL`,
                            result: `${formatFigures(one.net * (titre.number ?? 0))} mg`,
                          }
                        : {
                            label: "Water found, first reading",
                            sum: isCharge
                              ? `${formatFigures(one.net)} mC ÷ ${formatNumber(CHARGE_PER_MICROGRAM, 3)} mC/µg`
                              : `${formatFigures(one.net)} µg shown`,
                            result: `${formatFigures(one.value * one.grams)} µg`,
                          },
                      {
                        label: "For each kilogram",
                        sum:
                          mode === "volumetric"
                            ? `${formatFigures(one.net * (titre.number ?? 0))} mg ÷ ${formatFigures(one.grams, 6)} g × 1000`
                            : `${formatFigures(one.value * one.grams)} µg ÷ ${formatFigures(one.grams, 6)} g`,
                        result: `${formatFigures(one.value)} mg/kg`,
                      },
                      {
                        label: "In percent",
                        sum: `${formatFigures(one.value)} ÷ 10,000`,
                        result: `${formatFigures(one.value / 10_000, 4)}%`,
                      },
                    ]
              }
            />
          </div>
        )
      }
    />
  );
};

export default KarlFischerCalculator;
