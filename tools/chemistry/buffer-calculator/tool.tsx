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
import { formatNumber, roundTo } from "@/lib/money";

import { AmountField } from "../_kit/amount-field";
import {
  formatFigures,
  formatMass,
  formatMolar,
  formatVolume,
} from "../_kit/amounts";
import { Steps } from "../_kit/steps";
import { readSubstance } from "../_kit/substance";
import {
  MOLAR_UNITS,
  sizeOf,
  VOLUME_UNITS,
  type MolarUnit,
  type VolumeUnit,
} from "../_kit/units";
import { BUFFERS, phAt, planBuffer, type Ingredient } from "./logic";

/** Writes a pH with two decimals. */
const formatPh = (ph: number): string => roundTo(ph, 2).toFixed(2);

const BufferCalculator = () => {
  const [id, setId] = useState("phosphate");
  const [recipeId, setRecipeId] = useState("potassium");
  const [molarUnit, setMolarUnit] = useState<MolarUnit>("mM");
  const [volumeUnit, setVolumeUnit] = useState<VolumeUnit>("mL");
  const { figure, clear } = useFigures(
    {
      ph: "7.4",
      strength: "100",
      volume: "1000",
      warmth: "25",
      use: "",
      liquid: "1",
    },
    { warmth: "25", liquid: "1" },
  );

  const system = BUFFERS.find(({ value }) => value === id) ?? BUFFERS[0];
  const recipe =
    system.recipes.find(({ value }) => value === recipeId) ?? system.recipes[0];
  const ph = figure("ph", { min: 0, max: 14 });
  const strength = figure("strength", { exclusiveMin: true });
  const volume = figure("volume", { exclusiveMin: true });
  const warmth = figure("warmth", { min: 0, max: 60 });
  const use = figure("use", { min: 0, max: 60 });
  const liquid = figure("liquid", { exclusiveMin: true, max: 15 });

  const molar =
    strength.number && strength.number * sizeOf(MOLAR_UNITS, molarUnit);
  const litres =
    volume.number && volume.number * sizeOf(VOLUME_UNITS, volumeUnit);
  const celsius = warmth.number;
  const isReady =
    ph.number !== undefined &&
    molar &&
    molar <= 2 &&
    litres &&
    celsius !== undefined;
  const plan = isReady
    ? planBuffer(system, recipe, ph.number!, molar, celsius)
    : undefined;
  const titrant = recipe.parts.find(({ buffer }) => buffer === 0);
  const [low, high] = system.range;
  const isOutside =
    ph.number !== undefined && (ph.number < low || ph.number > high);

  /** Works out what to weigh or measure of one ingredient. */
  const measure = (part: Ingredient, perLitre: number) => {
    const moles = perLitre * (litres || 0);
    const molarity = part.buffer === 0 ? liquid.number : part.molarity;
    const mass = readSubstance(part.formula).mass ?? 0;
    return {
      name:
        part.buffer === 0 && molarity
          ? `${part.name}, ${formatFigures(molarity)} M`
          : part.name,
      moles,
      litres: part.molarity && molarity ? moles / molarity : undefined,
      text: part.molarity
        ? molarity
          ? formatVolume(moles / molarity)
          : "–"
        : formatMass(moles * mass, 4),
      sum: part.molarity
        ? `${formatFigures(moles)} mol ÷ ${formatFigures(molarity ?? 0)} M`
        : `${formatFigures(moles)} mol × ${formatNumber(mass, 3)} g/mol`,
    };
  };
  const parts = plan
    ? recipe.parts.map((part, index) => measure(part, plan.amounts[index]))
    : [];
  // The substance that is weighed comes first, then what brings it to pH.
  const order = recipe.parts[0].buffer === 0 ? [1, 0] : [0, 1];
  const wet = parts.reduce((sum, part) => sum + (part.litres ?? 0), 0);
  const isTooWet = Boolean(litres && wet > litres * 0.9);
  const shifted =
    plan && ph.number !== undefined && molar && celsius !== undefined
      ? use.number !== undefined
        ? phAt(system, ph.number, molar, celsius, use.number)
        : undefined
      : undefined;
  const isReadable = parts.length > 0 && !liquid.error && liquid.number;

  return (
    <CalculatorLayout
      inputs={
        <>
          <SelectField
            label="Buffer"
            value={id}
            onChange={setId}
            options={BUFFERS.map(({ value, label, range }) => ({
              value,
              label: `${label}, pH ${range[0]} to ${range[1]}`,
            }))}
            hint={system.note}
          />
          <SelectField
            label="Made from"
            value={recipe.value}
            onChange={setRecipeId}
            options={system.recipes.map(({ value, label }) => ({
              value,
              label,
            }))}
          />
          <NumberField
            label="pH you want"
            {...ph.props}
            hint={
              isOutside
                ? `Outside the useful range of ${low} to ${high}, so it holds the pH poorly`
                : undefined
            }
          />
          <AmountField
            label="Strength of the buffer"
            field={{
              ...strength.props,
              error:
                strength.error ??
                (molar && molar > 2
                  ? "The calculation works up to 2 M"
                  : undefined),
            }}
            unit={molarUnit}
            onUnit={setMolarUnit}
            units={MOLAR_UNITS}
          />
          <AmountField
            label="Final volume"
            field={volume.props}
            unit={volumeUnit}
            onUnit={setVolumeUnit}
            units={VOLUME_UNITS}
          />
          {titrant && (
            <NumberField
              label={`Strength of the ${titrant.formula} solution`}
              {...liquid.props}
              suffix="M"
            />
          )}
          <div className="grid grid-cols-2 items-start gap-3">
            <NumberField
              label="Temperature"
              {...warmth.props}
              suffix="°C"
              hint="When you set the pH"
            />
            <NumberField
              label="Used at (optional)"
              {...use.props}
              suffix="°C"
              hint="Such as 4 for a cold room"
            />
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        plan && isReadable && ph.number !== undefined && litres ? (
          <>
            {order.map((index) => (
              <ResultHero
                key={recipe.parts[index].formula}
                label={parts[index].name}
                value={parts[index].text}
              />
            ))}
            {shifted !== undefined && (
              <ResultHero
                label={`pH at ${formatNumber(use.number ?? 0)} °C`}
                value={formatPh(shifted)}
                note={`Set to ${formatPh(ph.number)} at ${formatNumber(celsius ?? 0)} °C`}
              />
            )}
            {isTooWet && (
              <p className="text-sm leading-relaxed text-danger">
                The liquids almost fill the flask or don&apos;t fit. Use a
                stronger solution or a weaker buffer.
              </p>
            )}
            <ResultRows
              rows={[
                {
                  label: "pKa in this solution",
                  value: formatNumber(plan.pk, 2),
                },
                {
                  label: "Ionic strength",
                  value: formatMolar(plan.ionic, 3),
                },
                {
                  label: "Buffer capacity",
                  value: `${formatMolar(plan.capacity, 3)} per pH`,
                },
              ]}
            />
            {plan.ionic > 0.5 && (
              <p className="text-sm leading-relaxed text-muted">
                This is a strong solution, so the real pH can differ by more
                than usual. Rely on the meter.
              </p>
            )}
            <Steps
              steps={[
                `Dissolve or mix both in about ${formatVolume(litres * 0.8, 2)} of water.${titrant ? ` Add the last part of the ${titrant.formula} drop by drop.` : ""}`,
                `Check the pH with a calibrated meter at ${formatNumber(celsius ?? 25)} °C and adjust it.`,
                `Fill up to ${formatVolume(litres)}, mix and check the pH again.`,
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            {isReady && !plan
              ? "These two ingredients can't reach that pH. Choose another recipe or buffer"
              : "Enter the pH, strength and volume"}
          </ResultEmpty>
        )
      }
      working={
        plan &&
        isReadable &&
        ph.number !== undefined &&
        molar &&
        litres && (
          <Working
            steps={[
              {
                label: "Buffer in total",
                sum: `${formatMolar(molar)} × ${formatVolume(litres)}`,
                result: `${formatFigures(molar * litres)} mol`,
              },
              {
                label: "Basic to acidic form near this pH, 10^(pH − pKa)",
                sum: `10^(${formatPh(ph.number)} − ${formatNumber(plan.pk, 2)})`,
                result: `${formatFigures(10 ** (ph.number - plan.pk), 3)} to 1`,
              },
              ...order.map((index) => ({
                label: parts[index].name,
                sum: parts[index].sum,
                result: parts[index].text,
              })),
            ]}
          />
        )
      }
    />
  );
};

export default BufferCalculator;
