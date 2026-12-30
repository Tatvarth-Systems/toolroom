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

import { AmountField } from "../_kit/amount-field";
import { formatFigures, formatFixed } from "../_kit/amounts";
import { ReadingsField, useReadings } from "../_kit/readings";
import { spreadOf } from "../_kit/statistics";
import { readSubstance } from "../_kit/substance";
import { SubstanceField } from "../_kit/substance-field";
import {
  ASSAYS,
  gramsFound,
  netVolume,
  STANDARDS,
  titrantNormality,
} from "./logic";

type Mode = "assay" | "standard";
type Basis = "weight" | "volume";

const MODES = [
  { value: "assay", label: "Test a sample" },
  { value: "standard", label: "Standardise the titrant" },
] as const;

const BASES = [
  { value: "weight", label: "Weighed, in g" },
  { value: "volume", label: "Pipetted, in mL" },
] as const;

const DIRECTIONS = [
  { value: "direct", label: "Direct: sample − blank" },
  { value: "back", label: "Back: blank − sample" },
] as const;

const STRENGTHS = [
  { value: "N", label: "N" },
  { value: "M", label: "M" },
] as const;

const OWN = "own";

const TitrationCalculator = () => {
  const [mode, setMode] = useState<Mode>("assay");
  const [assayId, setAssayId] = useState("naoh");
  const [standardId, setStandardId] = useState("khp");
  const [basis, setBasis] = useState<Basis>("weight");
  const [direction, setDirection] = useState<"direct" | "back">("direct");
  const [unit, setUnit] = useState<"N" | "M">("N");
  const [text, setText] = useState("H2SO4");
  const { figure, clear } = useFigures({
    strength: "1.002",
    blank: "",
    portion: "",
    purity: "",
    factor: "1",
    titrantFactor: "1",
  });
  const samples = useReadings([
    { first: "1.0124", second: "24.75" },
    { first: "1.0086", second: "24.60" },
    { first: "1.0151", second: "24.80" },
  ]);
  const standards = useReadings([
    { first: "0.5112", second: "25.05" },
    { first: "0.5098", second: "24.95" },
    { first: "0.5121", second: "25.10" },
  ]);

  const isAssay = mode === "assay";
  const list = isAssay ? ASSAYS : STANDARDS;
  const id = isAssay ? assayId : standardId;
  const known = list.find(({ value }) => value === id);
  const substance = readSubstance(known?.formula ?? text);
  const { mass } = substance;
  const name = known?.name ?? substance.name;

  const strength = figure("strength", { exclusiveMin: true });
  const blank = figure("blank");
  const portion = figure("portion", { min: 1 });
  const purity = figure("purity", { exclusiveMin: true, max: 100 });
  const ownFactor = figure("factor", { min: 1, max: 100, integer: true });
  const ownTitrant = figure("titrantFactor", {
    min: 1,
    max: 100,
    integer: true,
  });
  const factor = known?.factor ?? ownFactor.number;
  const titrantFactor = known?.titrantFactor ?? ownTitrant.number;
  const isBack = direction === "back";
  const needsBlank = isBack && blank.number === undefined;
  const normality =
    strength.number &&
    (unit === "N" ? strength.number : strength.number * (titrantFactor ?? 1));
  const isReady =
    mass &&
    factor &&
    titrantFactor &&
    !blank.error &&
    !portion.error &&
    !purity.error &&
    !needsBlank;
  const readings = isAssay ? samples : standards;

  /** Works out one reading; undefined while it is incomplete or uses no titrant. */
  const solve = (first?: number, second?: number) => {
    if (!isReady || !first || second === undefined) return undefined;
    const net = netVolume(second, blank.number ?? 0, isBack);
    if (net <= 0) return undefined;
    if (!isAssay) {
      const value = titrantNormality(
        first,
        net,
        mass,
        factor,
        purity.number,
        portion.number,
      );
      return { first, titre: second, net, grams: first, value };
    }
    if (!normality) return undefined;
    const grams = gramsFound(net, normality, mass, factor, portion.number);
    // Percent for a weight, grams per litre for a volume.
    const value =
      basis === "weight" ? (grams / first) * 100 : (grams / first) * 1000;
    return { first, titre: second, net, grams, value };
  };
  const solved = readings.read.flatMap(({ first, second }) => {
    const result = solve(first.value, second.value);
    return result ? [result] : [];
  });
  const isNegative =
    isReady &&
    readings.read.some(
      ({ second }) =>
        second.value !== undefined &&
        netVolume(second.value, blank.number ?? 0, isBack) <= 0,
    );
  const spread = spreadOf(solved.map(({ value }) => value));
  const one = solved[0];
  const isWeight = basis === "weight";

  /** Writes a result with the unit of the current mode. */
  const write = (value: number): string =>
    isAssay
      ? isWeight
        ? `${formatFixed(value, 2)}%`
        : `${formatFigures(value, 4)} g/L`
      : `${formatFixed(value, 4)} N`;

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
          <SelectField
            label="Titration"
            value={id}
            onChange={isAssay ? setAssayId : setStandardId}
            options={[
              ...list.map(({ value, label }) => ({ value, label })),
              { value: OWN, label: "Another titration" },
            ]}
            hint={
              known &&
              mass &&
              `${name[0].toUpperCase()}${name.slice(1)}, equivalent weight ${formatNumber(mass / known.factor, 2)}`
            }
          />
          {!known && (
            <>
              <SubstanceField
                label={
                  isAssay ? "Substance you look for" : "Standard you weigh"
                }
                value={text}
                onChange={setText}
                substance={substance}
              />
              <div className="grid grid-cols-2 items-start gap-3">
                <NumberField
                  label="Equivalents per mole"
                  {...ownFactor.props}
                  hint="Of this substance"
                />
                <NumberField
                  label="Of the titrant"
                  {...ownTitrant.props}
                  hint="Used when the strength is in M"
                />
              </div>
            </>
          )}
          {isAssay && (
            <>
              <AmountField
                label={`Strength of the ${known?.titrant ?? "titrant"}`}
                field={strength.props}
                unit={unit}
                onUnit={setUnit}
                units={STRENGTHS}
              />
              <SelectField
                label="Sample"
                value={basis}
                onChange={(value) => setBasis(value as Basis)}
                options={BASES}
              />
            </>
          )}
          <ReadingsField
            key={mode}
            title={isAssay ? "Readings" : "Readings of the standard"}
            labels={[
              isAssay ? (isWeight ? "Sample" : "Volume") : "Weight",
              "Titre",
            ]}
            units={[isAssay && !isWeight ? "mL" : "g", "mL"]}
            readings={readings}
          />
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label={isBack ? "Blank" : "Blank (optional)"}
              {...blank.props}
              error={
                blank.error ??
                (needsBlank
                  ? "A back titration needs the blank"
                  : isNegative
                    ? isBack
                      ? "The blank has to be larger than the titre"
                      : "The blank has to be smaller than the titre"
                    : undefined)
              }
              suffix="mL"
            />
            <SelectField
              label="Kind of titration"
              value={direction}
              onChange={(value) => setDirection(value as "direct" | "back")}
              options={DIRECTIONS}
            />
            <NumberField
              label="Dilution (optional)"
              {...portion.props}
              placeholder="1"
              suffix="×"
              hint="10 if you made up to 250 mL and took 25 mL"
            />
            {!isAssay && (
              <NumberField
                label="Purity of the standard"
                {...purity.props}
                placeholder="100"
                suffix="%"
              />
            )}
          </div>
          <FigureActions
            onClear={() => {
              clear();
              readings.clear(3);
            }}
          />
        </>
      }
      results={
        spread && one && mass && factor && titrantFactor ? (
          <>
            <ResultHero
              label={
                isAssay
                  ? `Result as ${name}`
                  : `Strength of the ${known?.titrant ?? "titrant"}`
              }
              value={write(spread.mean)}
              note={
                spread.count > 1
                  ? `Mean of ${spread.count} readings`
                  : "One reading"
              }
            />
            <ResultRows
              rows={[
                ...(isAssay
                  ? isWeight
                    ? []
                    : [
                        {
                          label: "Percent, w/v",
                          value: `${formatFigures(spread.mean / 10, 4)}%`,
                        },
                        {
                          label: "Molarity",
                          value: `${formatFigures(spread.mean / mass, 4)} M`,
                        },
                        {
                          label: "Normality",
                          value: `${formatFigures((spread.mean / mass) * factor, 4)} N`,
                        },
                      ]
                  : [
                      {
                        label: "Molarity",
                        value: `${formatFixed(spread.mean / titrantFactor, 4, 5)} M`,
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
            {isAssay && isWeight && spread.mean > 100 && (
              <p className="text-sm leading-relaxed text-danger">
                More than 100% points to a wrong strength, dilution or weight,
                or to something else in the sample that reacts too.
              </p>
            )}
            {spread.count === 1 && (
              <p className="text-sm leading-relaxed text-muted">
                Add a second and third reading to see how well they agree.
              </p>
            )}
          </>
        ) : (
          <ResultEmpty>
            Enter at least one reading to see the result
          </ResultEmpty>
        )
      }
      working={
        one &&
        mass &&
        factor && (
          <div className="space-y-5">
            {solved.length > 1 && (
              <FigureTable
                caption="Every reading"
                head={[
                  "No.",
                  isAssay && !isWeight ? "Volume" : "Weight",
                  "Titre used",
                  "Result",
                ]}
                rows={solved.map(({ first, net, value }, index) => [
                  String(index + 1),
                  `${formatFigures(first, 6)} ${isAssay && !isWeight ? "mL" : "g"}`,
                  `${formatFixed(net, 2, 3)} mL`,
                  write(value),
                ])}
              />
            )}
            <Working
              steps={[
                {
                  label: "Volume that reacted, first reading",
                  sum: isBack
                    ? `${formatFixed(blank.number ?? 0, 2, 3)} − ${formatFixed(one.titre, 2, 3)} mL`
                    : `${formatFixed(one.titre, 2, 3)} − ${formatFixed(blank.number ?? 0, 2, 3)} mL`,
                  result: `${formatFixed(one.net, 2, 3)} mL`,
                },
                {
                  label: "Equivalent weight",
                  sum: `${formatNumber(mass, 3)} ÷ ${factor}`,
                  result: `${formatNumber(mass / factor, 3)} g/eq`,
                },
                ...(isAssay && normality
                  ? [
                      {
                        label: `Found as ${name}`,
                        sum: `${formatFixed(one.net, 2, 3)} mL × ${formatFigures(normality)} N × ${formatNumber(mass / factor, 3)} ÷ 1000${portion.number ? ` × ${formatNumber(portion.number, 3)}` : ""}`,
                        result: `${formatFigures(one.grams)} g`,
                      },
                      {
                        label: isWeight ? "Share of the sample" : "Per litre",
                        sum: `${formatFigures(one.grams)} g ÷ ${formatFigures(one.first, 6)} ${isWeight ? "g × 100" : "mL × 1000"}`,
                        result: write(one.value),
                      },
                    ]
                  : [
                      {
                        label: "Strength of the titrant",
                        sum: `${formatFigures(one.first, 6)} g${purity.number ? ` × ${formatNumber(purity.number, 3)}%` : ""} × 1000 ÷ (${formatNumber(mass / factor, 3)} × ${formatFixed(one.net, 2, 3)} mL${portion.number ? ` × ${formatNumber(portion.number, 3)}` : ""})`,
                        result: write(one.value),
                      },
                    ]),
              ]}
            />
          </div>
        )
      }
    />
  );
};

export default TitrationCalculator;
