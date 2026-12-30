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
import { SelectField } from "@/components/ui/select-field";
import { formatNumber, readNumber } from "@/lib/money";

import { AmountField } from "../_kit/amount-field";
import { formatFigures, formatMass, formatVolume } from "../_kit/amounts";
import { SafetyNote } from "../_kit/safety-note";
import { Steps } from "../_kit/steps";
import { bottleMolarity, BOTTLES } from "../_kit/strengths";
import { readSubstance } from "../_kit/substance";
import { planAcid, TARGET_UNITS, type TargetUnit } from "./logic";

const LABELS: Record<TargetUnit, string> = {
  N: " N",
  M: " M",
  wv: "% w/v",
  ww: "% w/w",
};

const AcidDilutionCalculator = () => {
  const [id, setId] = useState(BOTTLES[0].value);
  const [unit, setUnit] = useState<TargetUnit>("N");
  /** What was typed over the usual figures of the chosen bottle. */
  const [label, setLabel] = useState<{
    percent?: string;
    density?: string;
    equivalents?: string;
  }>({});
  const { figure, clear } = useFigures({ target: "0.1", total: "1000" });

  const bottle = BOTTLES.find(({ value }) => value === id) ?? BOTTLES[0];
  const mass = readSubstance(bottle.formula).mass ?? 0;
  const typed = {
    percent: label.percent ?? String(bottle.percent),
    density: label.density ?? String(bottle.density),
    equivalents: label.equivalents ?? String(bottle.equivalents),
  };
  const percent = readNumber(typed.percent, { exclusiveMin: true, max: 100 });
  const density = readNumber(typed.density, { min: 0.5, max: 3 });
  const target = figure("target", { exclusiveMin: true });
  const total = figure("total", { exclusiveMin: true });
  const equivalents = Number(typed.equivalents);
  const hasChoice = bottle.equivalents > 1 && unit === "N";
  const isByWeight = unit === "ww";

  const strength =
    percent.value && density.value
      ? bottleMolarity(percent.value, density.value, mass)
      : undefined;
  const plan =
    percent.value && density.value && target.number && total.number
      ? planAcid({
          percent: percent.value,
          density: density.value,
          mass,
          equivalents,
          target: target.number,
          unit,
          total: total.number,
        })
      : undefined;
  const isTooStrong = Boolean(
    strength && target.number && total.number && !plan,
  );
  const volume = plan && plan.volume / 1000;
  const name = bottle.label.split(",")[0].toLowerCase();
  const size = total.number
    ? isByWeight
      ? formatMass(total.number)
      : formatVolume(total.number / 1000)
    : "";
  const targetText = `${formatFigures(target.number ?? 0)}${LABELS[unit]}`;

  return (
    <CalculatorLayout
      inputs={
        <>
          <SelectField
            label="Bottle"
            value={id}
            onChange={(value) => {
              setId(value);
              setLabel({});
            }}
            options={BOTTLES.map(({ value, label: text }) => ({
              value,
              label: text,
            }))}
          />
          <div className="grid grid-cols-2 items-start gap-3">
            <NumberField
              label="Strength on the label"
              value={typed.percent}
              onChange={(value) => setLabel({ ...label, percent: value })}
              error={percent.error}
              suffix="%"
              hint="Percent by weight"
            />
            <NumberField
              label="Density"
              value={typed.density}
              onChange={(value) => setLabel({ ...label, density: value })}
              error={density.error}
              suffix="g/mL"
              hint="Or specific gravity"
            />
          </div>
          <AmountField
            label="Strength you want"
            field={{
              ...target.props,
              error:
                target.error ??
                (isTooStrong ? "This is stronger than the bottle" : undefined),
            }}
            unit={unit}
            onUnit={setUnit}
            units={TARGET_UNITS}
          />
          {hasChoice && (
            <SelectField
              label="Hydrogen ions that react"
              value={typed.equivalents}
              onChange={(value) => setLabel({ ...label, equivalents: value })}
              options={Array.from(
                { length: bottle.equivalents },
                (_, index) => ({
                  value: String(index + 1),
                  label: `${index + 1} per molecule`,
                }),
              )}
              hint={
                bottle.value === "h3po4"
                  ? "Titrations of phosphoric acid mostly use 1 or 2, by indicator"
                  : "Both react with a strong base"
              }
            />
          )}
          <NumberField
            label={isByWeight ? "Total weight" : "Final volume"}
            {...total.props}
            suffix={isByWeight ? "g" : "mL"}
          />
          <FigureActions
            onClear={() => {
              clear();
              setLabel({});
            }}
          />
        </>
      }
      results={
        <>
          {plan && volume ? (
            <>
              <ResultHero
                label={`${bottle.label.split(",")[0]} to take`}
                value={formatVolume(volume)}
                note={`or weigh ${formatMass(plan.weight, 4)}, for ${size} of ${targetText}`}
              />
              <ResultRows
                rows={[
                  ...(plan.water === undefined
                    ? []
                    : [
                        {
                          label: "Water to weigh",
                          value: formatMass(plan.water, 4),
                          strong: true,
                        },
                      ]),
                  {
                    label: "The bottle holds",
                    value: `${formatNumber(plan.molarity, 2)} M`,
                  },
                  ...(bottle.equivalents > 1
                    ? [
                        {
                          label: "As normality",
                          value: `${formatNumber(plan.molarity * equivalents, 2)} N`,
                        },
                      ]
                    : []),
                  {
                    label: `Pure ${bottle.formula === "CH3COOH" ? "acetic acid" : readSubstance(bottle.formula).hint?.split(",")[0]} in it`,
                    value: formatMass(plan.pure, 4),
                  },
                ]}
              />
              <Steps
                steps={
                  isByWeight
                    ? [
                        `Weigh ${formatMass(plan.water ?? 0, 4)} of cold water into a beaker.`,
                        `Add ${formatMass(plan.weight, 4)} of the ${name} slowly, with stirring.`,
                        "Let it cool, then move it to a labelled bottle.",
                      ]
                    : [
                        `Put cold water in the flask first, about half of the ${size}.`,
                        `Add ${formatVolume(volume)} of the ${name} slowly, with stirring.`,
                        `Let it cool to room temperature, fill up to ${size} and mix.`,
                        "Standardise it if you use it for titration.",
                      ]
                }
              />
            </>
          ) : (
            <ResultEmpty>
              {isTooStrong
                ? "Diluting can't make a solution stronger than the bottle"
                : "Enter the strength and volume you want"}
            </ResultEmpty>
          )}
          <SafetyNote>
            <strong>
              Always add the {bottle.kind} to the water, never water to the{" "}
              {bottle.kind}.
            </strong>{" "}
            Mixing gives off heat and can spit. Wear goggles, gloves and a lab
            coat, work in a fume hood, and read the safety data sheet.
          </SafetyNote>
        </>
      }
      working={
        plan &&
        percent.value &&
        density.value &&
        target.number &&
        total.number && (
          <Working
            steps={[
              {
                label: "Molarity of the bottle",
                sum: `${formatNumber(percent.value, 2)} × ${formatNumber(density.value, 3)} × 10 ÷ ${formatNumber(mass, 3)} g/mol`,
                result: `${formatNumber(plan.molarity, 2)} M`,
              },
              ...(unit === "N"
                ? [
                    {
                      label: "Molarity you want",
                      sum: `${formatFigures(target.number)} N ÷ ${equivalents}`,
                      result: `${formatFigures(target.number / equivalents)} M`,
                    },
                  ]
                : []),
              {
                label: "Pure substance needed",
                sum:
                  unit === "N" || unit === "M"
                    ? `${formatFigures(unit === "N" ? target.number / equivalents : target.number)} M × ${formatFigures(total.number / 1000)} L × ${formatNumber(mass, 3)} g/mol`
                    : `${formatFigures(target.number)}% × ${formatFigures(total.number)} ${isByWeight ? "g" : "mL"}`,
                result: formatMass(plan.pure, 4),
              },
              {
                label: "Weight from the bottle",
                sum: `${formatMass(plan.pure, 4)} ÷ ${formatNumber(percent.value, 2)}%`,
                result: formatMass(plan.weight, 4),
              },
              {
                label: "Volume from the bottle",
                sum: `${formatMass(plan.weight, 4)} ÷ ${formatNumber(density.value, 3)} g/mL`,
                result: formatVolume(plan.volume / 1000),
              },
            ]}
          />
        )
      }
    />
  );
};

export default AcidDilutionCalculator;
