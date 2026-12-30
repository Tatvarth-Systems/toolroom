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

import { AmountField } from "../_kit/amount-field";
import { formatFigures, formatMolar } from "../_kit/amounts";
import { readSubstance } from "../_kit/substance";
import { SubstanceField } from "../_kit/substance-field";
import { MOLAR_UNITS, sizeOf, type MolarUnit } from "../_kit/units";
import {
  absorptivityFrom,
  adviseReading,
  concentrationFrom,
  percentToMolar,
  toAbsorbance,
  toTransmittance,
  type Basis,
} from "./logic";

type Goal = "concentration" | "absorptivity" | "absorbance";

const GOALS = [
  { value: "concentration", label: "Concentration" },
  { value: "absorptivity", label: "Absorptivity" },
  { value: "absorbance", label: "Absorbance" },
] as const;

const READINGS = [
  { value: "A", label: "A" },
  { value: "T", label: "% T" },
] as const;

const BASES = [
  { value: "molar", label: "Molar, L/(mol·cm)" },
  { value: "percent", label: "A(1%, 1 cm), as in a pharmacopoeia" },
] as const;

const BeerLambertCalculator = () => {
  const [goal, setGoal] = useState<Goal>("concentration");
  const [readingUnit, setReadingUnit] = useState<"A" | "T">("A");
  const [basis, setBasis] = useState<Basis>("molar");
  const [molarUnit, setMolarUnit] = useState<MolarUnit>("uM");
  const [text, setText] = useState("");
  const { figure, clear } = useFigures(
    {
      reading: "0.311",
      blank: "",
      absorptivity: "6220",
      concentration: "50",
      grams: "0.001",
      path: "1",
      dilution: "",
    },
    { path: "1" },
  );

  const reading = figure("reading", {
    ...(readingUnit === "T" && { exclusiveMin: true, max: 100 }),
  });
  const blank = figure("blank");
  const absorptivity = figure("absorptivity", { exclusiveMin: true });
  const concentration = figure("concentration", { exclusiveMin: true });
  const grams = figure("grams", { exclusiveMin: true });
  const path = figure("path", { exclusiveMin: true });
  const dilution = figure("dilution", { min: 1 });
  const substance = readSubstance(text);
  const { mass } = substance;
  const isMolar = basis === "molar";

  const measured =
    reading.number === undefined
      ? undefined
      : readingUnit === "T"
        ? toAbsorbance(reading.number)
        : reading.number;
  const net =
    measured === undefined || blank.error
      ? undefined
      : measured - (blank.number ?? 0);
  // In mol/L or g/100 mL, by the way the absorptivity is stated.
  const given = isMolar
    ? concentration.number &&
      concentration.number * sizeOf(MOLAR_UNITS, molarUnit)
    : grams.number;
  const times = dilution.number ?? 1;
  const l = path.number;

  const found =
    goal === "concentration" &&
    net !== undefined &&
    net > 0 &&
    absorptivity.number &&
    l &&
    !dilution.error
      ? concentrationFrom(net, absorptivity.number, l)
      : undefined;
  const strength =
    goal === "absorptivity" && net !== undefined && net > 0 && given && l
      ? absorptivityFrom(net, given, l)
      : undefined;
  const expected =
    goal === "absorbance" && absorptivity.number && given && l
      ? absorptivity.number * given * l
      : undefined;
  const advice =
    expected !== undefined
      ? adviseReading(expected)
      : measured !== undefined && goal !== "absorbance"
        ? adviseReading(measured)
        : undefined;
  const isBlankHigh = net !== undefined && net <= 0 && goal !== "absorbance";

  /** Writes a concentration in the unit of the chosen basis. */
  const write = (value: number): string =>
    isMolar ? formatMolar(value) : `${formatFigures(value, 4)} g/100 mL`;
  const perLitre =
    found === undefined
      ? undefined
      : isMolar
        ? mass && found * times * mass
        : found * times * 10;

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What to work out"
            options={GOALS}
            value={goal}
            onChange={setGoal}
          />
          {goal !== "absorbance" && (
            <>
              <AmountField
                label={readingUnit === "A" ? "Absorbance" : "Transmittance"}
                field={reading.props}
                unit={readingUnit}
                onUnit={setReadingUnit}
                units={READINGS}
              />
              <NumberField
                label="Absorbance of the blank (optional)"
                {...blank.props}
                error={
                  blank.error ??
                  (isBlankHigh && blank.number
                    ? "The blank has to be lower than the sample"
                    : undefined)
                }
                hint="Leave empty if you set the instrument to zero with it"
              />
            </>
          )}
          <SelectField
            label="Absorptivity stated as"
            value={basis}
            onChange={(value) => setBasis(value as Basis)}
            options={BASES}
          />
          {goal !== "absorptivity" && (
            <NumberField
              label={isMolar ? "Molar absorptivity (ε)" : "A(1%, 1 cm)"}
              {...absorptivity.props}
              hint={
                isMolar
                  ? "At your wavelength and in your solvent"
                  : "Absorbance of 1 g in 100 mL in a 1 cm cell"
              }
            />
          )}
          {goal !== "concentration" &&
            (isMolar ? (
              <AmountField
                label="Concentration"
                field={concentration.props}
                unit={molarUnit}
                onUnit={setMolarUnit}
                units={MOLAR_UNITS}
              />
            ) : (
              <NumberField
                label="Concentration"
                {...grams.props}
                suffix="g/dL"
                hint="Grams in 100 mL"
              />
            ))}
          <div className="grid grid-cols-2 items-start gap-3">
            <NumberField label="Path length" {...path.props} suffix="cm" />
            {goal === "concentration" && (
              <NumberField
                label="Dilution (optional)"
                {...dilution.props}
                placeholder="1"
                suffix="×"
              />
            )}
          </div>
          <SubstanceField
            label="Substance (optional)"
            value={text}
            onChange={setText}
            substance={substance}
          />
          <FigureActions onClear={clear} />
        </>
      }
      results={
        found !== undefined ? (
          <>
            <ResultHero
              label={times > 1 ? "In the original sample" : "Concentration"}
              value={write(found * times)}
              note={
                times > 1 &&
                `${write(found)} in the cell, × ${formatNumber(times, 3)}`
              }
            />
            <ResultRows
              rows={[
                ...(perLitre
                  ? [
                      {
                        label: "By weight",
                        value: `${formatFigures(perLitre * 1000, 4)} mg/L`,
                      },
                    ]
                  : []),
                { label: "Absorbance used", value: formatFigures(net ?? 0, 4) },
                {
                  label: "Transmittance",
                  value: `${formatNumber(toTransmittance(measured ?? 0), 2)}%`,
                },
              ]}
            />
          </>
        ) : strength !== undefined ? (
          <>
            <ResultHero
              label={isMolar ? "Molar absorptivity (ε)" : "A(1%, 1 cm)"}
              value={formatFigures(strength, 4)}
              note={isMolar ? "L/(mol·cm)" : "for 1 g in 100 mL"}
            />
            {mass && (
              <ResultRows
                rows={[
                  isMolar
                    ? {
                        label: "Same as A(1%, 1 cm)",
                        value: formatFigures((strength * 10) / mass, 4),
                      }
                    : {
                        label: "Same as molar",
                        value: `${formatFigures(percentToMolar(strength, mass), 4)} L/(mol·cm)`,
                      },
                ]}
              />
            )}
          </>
        ) : expected !== undefined ? (
          <>
            <ResultHero
              label="Expected absorbance"
              value={formatFigures(expected, 4)}
            />
            <ResultRows
              rows={[
                {
                  label: "Transmittance",
                  value: `${formatFigures(toTransmittance(expected), 4)}%`,
                },
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            {isBlankHigh
              ? "The reading has to be above the blank"
              : "Enter the figures you have to see the result"}
          </ResultEmpty>
        )
      }
      working={
        l !== undefined &&
        (found !== undefined ||
          strength !== undefined ||
          expected !== undefined) && (
          <div className="space-y-5">
            {advice && (
              <p className="text-sm leading-relaxed text-muted">
                {advice === "high"
                  ? "An absorbance above 2 lets less than 1% of the light through. Many instruments read too low there, so dilute the sample."
                  : "An absorbance below 0.05 is close to the noise. Use a stronger solution or a longer cell."}
              </p>
            )}
            <Working
              steps={[
                ...(readingUnit === "T" &&
                goal !== "absorbance" &&
                reading.number &&
                measured !== undefined
                  ? [
                      {
                        label: "Absorbance from transmittance",
                        sum: `−log₁₀(${formatNumber(reading.number, 3)} ÷ 100)`,
                        result: formatFigures(measured, 4),
                      },
                    ]
                  : []),
                ...(blank.number &&
                goal !== "absorbance" &&
                measured !== undefined
                  ? [
                      {
                        label: "Without the blank",
                        sum: `${formatFigures(measured, 4)} − ${formatFigures(blank.number, 4)}`,
                        result: formatFigures(net ?? 0, 4),
                      },
                    ]
                  : []),
                ...(found !== undefined && absorptivity.number
                  ? [
                      {
                        label: "c = A ÷ (ε × l)",
                        sum: `${formatFigures(net ?? 0, 4)} ÷ (${formatFigures(absorptivity.number)} × ${formatNumber(l, 3)} cm)`,
                        result: write(found),
                      },
                    ]
                  : strength !== undefined && given
                    ? [
                        {
                          label: "ε = A ÷ (c × l)",
                          sum: `${formatFigures(net ?? 0, 4)} ÷ (${write(given)} × ${formatNumber(l, 3)} cm)`,
                          result: formatFigures(strength, 4),
                        },
                      ]
                    : expected !== undefined && absorptivity.number && given
                      ? [
                          {
                            label: "A = ε × c × l",
                            sum: `${formatFigures(absorptivity.number)} × ${write(given)} × ${formatNumber(l, 3)} cm`,
                            result: formatFigures(expected, 4),
                          },
                        ]
                      : []),
              ]}
            />
          </div>
        )
      }
    />
  );
};

export default BeerLambertCalculator;
