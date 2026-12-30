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
import { formatFigures, formatMass } from "../_kit/amounts";
import { readSubstance } from "../_kit/substance";
import { SubstanceField } from "../_kit/substance-field";
import { sizeOf, VOLUME_UNITS, type VolumeUnit } from "../_kit/units";
import { equivalentWeight, massForNormality, REACTIONS } from "./logic";

type Mode = "mass" | "convert";

const MODES = [
  { value: "mass", label: "Grams to weigh" },
  { value: "convert", label: "Normality and molarity" },
] as const;

const DIRECTIONS = [
  { value: "N", label: "N" },
  { value: "M", label: "M" },
] as const;

const OWN = "own";

const NormalityCalculator = () => {
  const [mode, setMode] = useState<Mode>("mass");
  const [id, setId] = useState("k2cr2o7");
  const [text, setText] = useState("H2SO4");
  const [unit, setUnit] = useState<VolumeUnit>("mL");
  const [from, setFrom] = useState<"N" | "M">("N");
  const { figure, clear } = useFigures({
    normality: "0.1",
    volume: "1000",
    purity: "",
    factor: "2",
  });

  const listed = REACTIONS.find(({ value }) => value === id);
  const substance = readSubstance(listed?.formula ?? text);
  const own = figure("factor", { min: 1, max: 100, integer: true });
  const factor = listed?.factor ?? own.number;
  const strength = figure("normality", { exclusiveMin: true });
  const volume = figure("volume", { exclusiveMin: true });
  const purity = figure("purity", { exclusiveMin: true, max: 100 });
  const { mass } = substance;
  const litres = volume.number && volume.number * sizeOf(VOLUME_UNITS, unit);
  const pure = purity.number ?? 100;
  const grams =
    mode === "mass" &&
    mass &&
    factor &&
    strength.number &&
    litres &&
    !purity.error
      ? massForNormality(strength.number, litres, mass, factor, pure)
      : undefined;
  const converted =
    mode === "convert" && factor && strength.number
      ? from === "N"
        ? strength.number / factor
        : strength.number * factor
      : undefined;
  const to = from === "N" ? "M" : "N";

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
            label="Substance and reaction"
            value={id}
            onChange={setId}
            options={[
              ...REACTIONS.map(({ value, label }) => ({ value, label })),
              { value: OWN, label: "Another substance" },
            ]}
            hint={
              listed &&
              `${substance.hint?.split(",")[0]} ${listed.why}, so the factor is ${listed.factor}`
            }
          />
          {!listed && (
            <>
              <SubstanceField
                value={text}
                onChange={setText}
                substance={substance}
              />
              <NumberField
                label="Equivalents in one mole"
                {...own.props}
                hint="H⁺ given or taken, or electrons moved, per formula"
              />
            </>
          )}
          {mode === "mass" ? (
            <>
              <NumberField
                label="Normality you want"
                {...strength.props}
                suffix="N"
                hint="N/10 is 0.1 N, N/50 is 0.02 N"
              />
              <AmountField
                label="Final volume"
                field={volume.props}
                unit={unit}
                onUnit={setUnit}
                units={VOLUME_UNITS}
              />
              <NumberField
                label="Purity (optional)"
                {...purity.props}
                placeholder="100"
                suffix="%"
              />
            </>
          ) : (
            <AmountField
              label="Strength"
              field={strength.props}
              unit={from}
              onUnit={setFrom}
              units={DIRECTIONS}
            />
          )}
          <FigureActions onClear={clear} />
        </>
      }
      results={
        grams && mass && factor && litres ? (
          <>
            <ResultHero
              label={`Weight of ${substance.name}`}
              value={formatMass(grams)}
              note={`Dissolve and fill up to ${formatFigures(volume.number ?? 0)} ${VOLUME_UNITS.find(({ value }) => value === unit)?.label}`}
            />
            <ResultRows
              rows={[
                {
                  label: "Equivalent weight",
                  value: `${formatNumber(equivalentWeight(mass, factor), 3)} g/eq`,
                },
                {
                  label: "Molar mass",
                  value: `${formatNumber(mass, 3)} g/mol`,
                },
                {
                  label: "Same as",
                  value: `${formatFigures((strength.number ?? 0) / factor)} M`,
                },
              ]}
            />
            {(listed?.formula === "NaOH" || listed?.formula === "KOH") && (
              <p className="text-sm leading-relaxed text-muted">
                The pellets take up water and carbon dioxide from the air, so
                weigh quickly and standardise the solution against KHP.
              </p>
            )}
            {listed?.formula === "H2SO4" && (
              <p className="text-sm leading-relaxed text-muted">
                This is the weight of pure acid. For a bottle with a strength
                and a density, use the acid dilution calculator, and add the
                acid to the water.
              </p>
            )}
          </>
        ) : converted && strength.number ? (
          <>
            <ResultHero
              label={to === "M" ? "Molarity" : "Normality"}
              value={`${formatFigures(converted)} ${to}`}
              note={`for a factor of ${factor}`}
            />
            {mass && factor && (
              <ResultRows
                rows={[
                  {
                    label: "Grams per litre",
                    value: `${formatFigures((from === "N" ? converted : strength.number) * mass)} g/L`,
                  },
                  {
                    label: "Equivalent weight",
                    value: `${formatNumber(equivalentWeight(mass, factor), 3)} g/eq`,
                  },
                ]}
              />
            )}
          </>
        ) : (
          <ResultEmpty>Enter a strength to begin</ResultEmpty>
        )
      }
      working={
        grams && mass && factor && litres && strength.number ? (
          <Working
            steps={[
              {
                label: "Equivalent weight",
                sum: `${formatNumber(mass, 3)} g/mol ÷ ${factor}`,
                result: `${formatNumber(equivalentWeight(mass, factor), 3)} g/eq`,
              },
              {
                label: "Mass of the pure substance",
                sum: `${formatFigures(strength.number)} N × ${formatFigures(litres)} L × ${formatNumber(equivalentWeight(mass, factor), 3)} g/eq`,
                result: formatMass((grams * pure) / 100),
              },
              ...(pure < 100
                ? [
                    {
                      label: "Corrected for purity",
                      sum: `${formatMass((grams * pure) / 100)} ÷ ${formatNumber(pure, 3)}%`,
                      result: formatMass(grams),
                    },
                  ]
                : []),
            ]}
          />
        ) : (
          converted &&
          strength.number && (
            <Working
              steps={[
                {
                  label: to === "M" ? "Molarity" : "Normality",
                  sum: `${formatFigures(strength.number)} ${from} ${to === "M" ? "÷" : "×"} ${factor}`,
                  result: `${formatFigures(converted)} ${to}`,
                },
              ]}
            />
          )
        )
      }
    />
  );
};

export default NormalityCalculator;
