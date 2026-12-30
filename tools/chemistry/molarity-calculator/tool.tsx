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
import { formatNumber } from "@/lib/money";

import { AmountField } from "../_kit/amount-field";
import {
  formatFigures,
  formatMass,
  formatMolar,
  formatMoles,
  formatVolume,
} from "../_kit/amounts";
import { PickRow } from "../_kit/pick-row";
import { Steps } from "../_kit/steps";
import { readSubstance } from "../_kit/substance";
import { SubstanceField } from "../_kit/substance-field";
import {
  MASS_UNITS,
  MOLAR_UNITS,
  sizeOf,
  VOLUME_UNITS,
  type MassUnit,
  type MolarUnit,
  type VolumeUnit,
} from "../_kit/units";
import { massToWeigh, strengthOf, volumeFor } from "./logic";

type Goal = "mass" | "strength" | "volume";

const GOALS = [
  { value: "mass", label: "Grams to weigh" },
  { value: "strength", label: "Molarity" },
  { value: "volume", label: "Volume" },
] as const;

const PICKS = [
  { label: "Sodium chloride", value: "NaCl" },
  { label: "Caustic soda", value: "NaOH" },
  { label: "KHP", value: "KHC8H4O4" },
  { label: "Copper sulfate, blue", value: "CuSO4.5H2O" },
  { label: "EDTA disodium", value: "Disodium EDTA dihydrate" },
];

const MolarityCalculator = () => {
  const [goal, setGoal] = useState<Goal>("mass");
  const [text, setText] = useState("NaCl");
  const [molarUnit, setMolarUnit] = useState<MolarUnit>("M");
  const [volumeUnit, setVolumeUnit] = useState<VolumeUnit>("mL");
  const [massUnit, setMassUnit] = useState<MassUnit>("g");
  const { figure, clear } = useFigures({
    molar: "0.1",
    volume: "500",
    grams: "2.922",
    purity: "",
  });

  const substance = readSubstance(text);
  const molar = figure("molar", { exclusiveMin: true });
  const volume = figure("volume", { exclusiveMin: true });
  const grams = figure("grams", { exclusiveMin: true });
  const purity = figure("purity", { exclusiveMin: true, max: 100 });

  const { mass } = substance;
  const pure = purity.number ?? 100;
  const given = {
    molar: molar.number && molar.number * sizeOf(MOLAR_UNITS, molarUnit),
    litres: volume.number && volume.number * sizeOf(VOLUME_UNITS, volumeUnit),
    grams: grams.number && grams.number * sizeOf(MASS_UNITS, massUnit),
  };

  /** Fills in the one amount that wasn't given. */
  const solve = () => {
    if (!mass || purity.error) return undefined;
    if (goal === "mass")
      return (
        given.molar &&
        given.litres && {
          molar: given.molar,
          litres: given.litres,
          grams: massToWeigh(given.molar, given.litres, mass, pure),
        }
      );
    if (goal === "strength")
      return (
        given.grams &&
        given.litres && {
          grams: given.grams,
          litres: given.litres,
          molar: strengthOf(given.grams, given.litres, mass, pure),
        }
      );
    return (
      given.grams &&
      given.molar && {
        grams: given.grams,
        molar: given.molar,
        litres: volumeFor(given.grams, given.molar, mass, pure),
      }
    );
  };
  const answer = solve() || undefined;
  const isImpure = pure < 100;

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
          <SubstanceField
            value={text}
            onChange={setText}
            substance={substance}
          />
          <PickRow label="Common ones" picks={PICKS} onPick={setText} />
          {goal !== "mass" && (
            <AmountField
              label="Weighed amount"
              field={grams.props}
              unit={massUnit}
              onUnit={setMassUnit}
              units={MASS_UNITS}
            />
          )}
          {goal !== "strength" && (
            <AmountField
              label="Molarity"
              field={molar.props}
              unit={molarUnit}
              onUnit={setMolarUnit}
              units={MOLAR_UNITS}
            />
          )}
          {goal !== "volume" && (
            <AmountField
              label="Final volume"
              field={volume.props}
              unit={volumeUnit}
              onUnit={setVolumeUnit}
              units={VOLUME_UNITS}
            />
          )}
          <NumberField
            label="Purity (optional)"
            {...purity.props}
            placeholder="100"
            suffix="%"
            hint="The assay printed on the label"
          />
          <FigureActions onClear={clear} />
        </>
      }
      results={
        answer && mass ? (
          <>
            {goal === "mass" && (
              <ResultHero
                label={`Weight of ${substance.name}`}
                value={formatMass(answer.grams)}
                note={`For ${formatVolume(answer.litres)} at ${formatMolar(answer.molar)}`}
              />
            )}
            {goal === "strength" && (
              <ResultHero
                label="Molarity"
                value={formatMolar(answer.molar)}
                note={`${formatMass(answer.grams)} in ${formatVolume(answer.litres)}`}
              />
            )}
            {goal === "volume" && (
              <ResultHero
                label="Make up to"
                value={formatVolume(answer.litres)}
                note={`${formatMass(answer.grams)} gives this much at ${formatMolar(answer.molar)}`}
              />
            )}
            <ResultRows
              rows={[
                {
                  label: "Amount of substance",
                  value: formatMoles(answer.molar * answer.litres),
                },
                {
                  label: "Molar mass",
                  value: `${formatNumber(mass, 3)} g/mol`,
                },
                {
                  label: "Same strength by weight",
                  value: `${formatFigures(answer.molar * mass)} g/L`,
                },
                {
                  label: "Percent, w/v",
                  value: `${formatFigures((answer.molar * mass) / 10, 4)}%`,
                },
              ]}
            />
            <Steps
              steps={[
                `Weigh ${formatMass(answer.grams)} of ${substance.name}.`,
                `Dissolve it in about ${formatVolume(answer.litres * 0.7, 2)} of water, with stirring.`,
                `Let it come to room temperature and move it to a volumetric flask, rinsing the beaker.`,
                `Fill up to ${formatVolume(answer.litres)} and mix.`,
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            Enter the substance and two amounts to see the third
          </ResultEmpty>
        )
      }
      working={
        answer &&
        mass && (
          <Working
            steps={
              goal === "mass"
                ? [
                    {
                      label: "Moles needed",
                      sum: `${formatFigures(answer.molar)} mol/L × ${formatFigures(answer.litres)} L`,
                      result: `${formatFigures(answer.molar * answer.litres)} mol`,
                    },
                    {
                      label: "Mass of the pure substance",
                      sum: `${formatFigures(answer.molar * answer.litres)} mol × ${formatNumber(mass, 3)} g/mol`,
                      result: formatMass(answer.molar * answer.litres * mass),
                    },
                    ...(isImpure
                      ? [
                          {
                            label: "Corrected for purity",
                            sum: `${formatMass(answer.molar * answer.litres * mass)} ÷ ${formatNumber(pure, 3)}%`,
                            result: formatMass(answer.grams),
                          },
                        ]
                      : []),
                  ]
                : [
                    {
                      label: "Moles you weighed",
                      sum: `${formatFigures(answer.grams)} g${isImpure ? ` × ${formatNumber(pure, 3)}%` : ""} ÷ ${formatNumber(mass, 3)} g/mol`,
                      result: `${formatFigures(answer.molar * answer.litres)} mol`,
                    },
                    goal === "strength"
                      ? {
                          label: "Moles per litre",
                          sum: `${formatFigures(answer.molar * answer.litres)} mol ÷ ${formatFigures(answer.litres)} L`,
                          result: `${formatFigures(answer.molar)} mol/L`,
                        }
                      : {
                          label: "Volume at this strength",
                          sum: `${formatFigures(answer.molar * answer.litres)} mol ÷ ${formatFigures(answer.molar)} mol/L`,
                          result: `${formatFigures(answer.litres)} L`,
                        },
                  ]
            }
          />
        )
      }
    />
  );
};

export default MolarityCalculator;
