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
import { formatFigures, formatMass, formatVolume } from "../_kit/amounts";
import { SafetyNote } from "../_kit/safety-note";
import { Steps } from "../_kit/steps";
import {
  boxLitres,
  chlorineNeeded,
  JOBS,
  MOST_TO_DRINK,
  productNeeded,
  PRODUCTS,
  roundLitres,
  TANK_UNITS,
  type JobId,
  type ProductId,
  type TankUnit,
} from "./logic";

type Shape = "known" | "box" | "round";

const SHAPES = [
  { value: "known", label: "I know the volume" },
  { value: "round", label: "Round tank" },
  { value: "box", label: "Box-shaped tank" },
] as const;

const ChlorineDoseCalculator = () => {
  const [job, setJob] = useState<JobId>("drinking");
  const [shape, setShape] = useState<Shape>("known");
  const [unit, setUnit] = useState<TankUnit>("L");
  const [productId, setProductId] = useState<ProductId>("powder");
  const [typedPercent, setTypedPercent] = useState<string>();
  const [typedDose, setTypedDose] = useState<string>();

  const product = PRODUCTS.find(({ value }) => value === productId)!;
  const start = JOBS.find(({ value }) => value === job)!;
  const { figure, clear } = useFigures({
    volume: "1000",
    diameter: "1.1",
    length: "2",
    width: "1.5",
    depth: "1.05",
  });
  const volume = figure("volume", { exclusiveMin: true });
  const diameter = figure("diameter", { exclusiveMin: true });
  const length = figure("length", { exclusiveMin: true });
  const width = figure("width", { exclusiveMin: true });
  const depth = figure("depth", { exclusiveMin: true });
  /** Reads a figure that follows the chosen job or product until it is typed over. */
  const readOwn = (typed: string | undefined, usual: number, max: number) => {
    const text = typed ?? String(usual);
    const value = Number(text.trim().replace(",", "."));
    const isGood = text.trim() !== "" && value > 0 && value <= max;
    return {
      text,
      value: isGood ? value : undefined,
      error:
        text.trim() && !isGood
          ? `Enter more than 0 and up to ${formatNumber(max)}`
          : undefined,
    };
  };
  const dose = readOwn(typedDose, start.dose, 1000);
  const percent = readOwn(typedPercent, product.percent, 100);

  const litres =
    shape === "known"
      ? volume.number &&
        volume.number * TANK_UNITS.find(({ value }) => value === unit)!.size
      : shape === "round"
        ? diameter.number &&
          depth.number &&
          roundLitres(diameter.number, depth.number)
        : length.number &&
          width.number &&
          depth.number &&
          boxLitres(length.number, width.number, depth.number);
  const chlorine = litres && dose.value && chlorineNeeded(litres, dose.value);
  const amount =
    chlorine && percent.value && productNeeded(chlorine, percent.value);
  /** Writes an amount of the chosen product. */
  const write = (value: number): string =>
    product.isLiquid ? formatVolume(value / 1000, 3) : formatMass(value, 3);
  const isTank = job === "tank";
  const name = product.isLiquid ? "liquid" : "powder";

  return (
    <CalculatorLayout
      inputs={
        <>
          <SelectField
            label="What for"
            value={job}
            onChange={(value) => {
              setJob(value as JobId);
              setTypedDose(undefined);
            }}
            options={JOBS}
          />
          <NumberField
            label="Dose of chlorine"
            value={dose.text}
            onChange={setTypedDose}
            error={dose.error}
            suffix="mg/L"
            hint={
              isTank
                ? "WHO's advice for tanks comes to about 50 mg/L for 24 hours"
                : "Dirty water needs more. Test what is left after 30 minutes"
            }
          />
          <SegmentedControl
            label="Size of the tank"
            options={SHAPES}
            value={shape}
            onChange={setShape}
            className="flex-wrap"
          />
          {shape === "known" ? (
            <AmountField
              label="Volume of water"
              field={volume.props}
              unit={unit}
              onUnit={setUnit}
              units={TANK_UNITS}
            />
          ) : (
            <div className="grid items-start gap-3 sm:grid-cols-3">
              {shape === "round" ? (
                <NumberField
                  label="Diameter inside"
                  {...diameter.props}
                  suffix="m"
                />
              ) : (
                <>
                  <NumberField label="Length" {...length.props} suffix="m" />
                  <NumberField label="Width" {...width.props} suffix="m" />
                </>
              )}
              <NumberField
                label="Depth of the water"
                {...depth.props}
                suffix="m"
              />
            </div>
          )}
          <SelectField
            label="Product"
            value={productId}
            onChange={(value) => {
              setProductId(value as ProductId);
              setTypedPercent(undefined);
            }}
            options={PRODUCTS.map(({ value, label }) => ({ value, label }))}
          />
          <NumberField
            label="Available chlorine"
            value={percent.text}
            onChange={setTypedPercent}
            error={percent.error}
            suffix="%"
            hint={
              product.isLiquid
                ? "From the label, as g in 100 mL. It drops in storage"
                : "From the label. Old or damp powder holds much less"
            }
          />
          <FigureActions
            onClear={() => {
              clear();
              setTypedDose("");
              setTypedPercent(undefined);
            }}
          />
        </>
      }
      results={
        amount && chlorine && litres ? (
          <>
            <ResultHero
              label={`${product.label} to add`}
              value={write(amount)}
              note={`For ${formatNumber(litres, 0)} litres at ${formatNumber(dose.value ?? 0, 2)} mg/L`}
            />
            <ResultRows
              rows={[
                {
                  label: "Pure chlorine in it",
                  value: formatMass(chlorine, 3),
                },
                {
                  label: "Or of a 1% solution",
                  value: formatVolume(chlorine / 10, 3),
                },
                ...(shape === "known" && unit === "L"
                  ? []
                  : [
                      {
                        label: "Volume of water",
                        value: `${formatNumber(litres, 0)} L`,
                      },
                    ]),
              ]}
            />
            <SafetyNote>
              Never mix a chlorine product with acid, toilet cleaner, vinegar or
              ammonia. That sets free poisonous gas. Work in fresh air, wear
              gloves and eye protection, and add the {name} to water, not water
              to the {name}.
            </SafetyNote>
            {!isTank && (dose.value ?? 0) > MOST_TO_DRINK && (
              <p role="alert" className="text-sm leading-relaxed text-danger">
                This is above 5 mg/L, WHO&apos;s limit for chlorine in drinking
                water. Don&apos;t drink it before a test shows less.
              </p>
            )}
            {isTank && (
              <p className="text-sm leading-relaxed text-danger">
                Nobody may drink this water. Empty the tank and rinse it before
                use.
              </p>
            )}
          </>
        ) : (
          <ResultEmpty>
            Enter the size of the tank, the dose and the strength
          </ResultEmpty>
        )
      }
      working={
        amount &&
        chlorine &&
        litres &&
        percent.value &&
        dose.value && (
          <div className="space-y-5">
            <Steps
              title="How to do it"
              steps={
                isTank
                  ? [
                      "Empty the tank, scrub it with detergent and flush it.",
                      "Fill it a quarter with clean water.",
                      `Add ${write(amount)} of the ${name}, then fill the tank to the top so that it mixes.`,
                      "Close the lid and wait 24 hours. Keep people from using the taps.",
                      "Empty it where the chlorine can't reach plants, fish or a septic tank.",
                      "Fill it with drinking water, wait 30 minutes and empty it again. Now it is ready.",
                    ]
                  : [
                      "Use clear water. Let mud settle or filter it first, because dirt eats up the chlorine.",
                      product.isLiquid
                        ? `Stir ${write(amount)} of the liquid into a bucket of water.`
                        : `Stir ${write(amount)} of the powder into a bucket of water. Let the white lime settle and use the clear part.`,
                      "Pour it into the tank and mix well.",
                      "Wait 30 minutes or longer.",
                      "Test the free chlorine. At least 0.5 mg/L should be left. If not, add more and wait again.",
                    ]
              }
            />
            <Working
              steps={[
                {
                  label: "Chlorine needed",
                  sum: `${formatNumber(litres, 1)} L × ${formatNumber(dose.value, 3)} mg/L ÷ 1000`,
                  result: `${formatFigures(chlorine, 4)} g`,
                },
                {
                  label: "Product needed",
                  sum: `${formatFigures(chlorine, 4)} g ÷ ${formatNumber(percent.value, 2)}%`,
                  result: product.isLiquid
                    ? `${formatFigures(amount, 4)} mL`
                    : `${formatFigures(amount, 4)} g`,
                },
              ]}
            />
          </div>
        )
      }
    />
  );
};

export default ChlorineDoseCalculator;
