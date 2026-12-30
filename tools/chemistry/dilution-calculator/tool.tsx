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

import { AmountField } from "../_kit/amount-field";
import { formatFigures, formatVolume } from "../_kit/amounts";
import { Steps } from "../_kit/steps";
import { sizeOf, VOLUME_UNITS, type VolumeUnit } from "../_kit/units";
import {
  isComparable,
  planSeries,
  stockVolume,
  STRENGTH_UNITS,
  strengthUnit,
  type StrengthUnit,
} from "./logic";

type Mode = "stock" | "result" | "series";

const MODES = [
  { value: "stock", label: "Make a dilution" },
  { value: "result", label: "Strength after" },
  { value: "series", label: "Serial dilution" },
] as const;

/** Writes a strength with its unit. */
const withUnit = (value: number, unit: StrengthUnit): string => {
  const { label } = strengthUnit(unit);
  const short = label.replace(/ \(.*\)/, "");
  return `${formatFigures(value, 4)}${short === "%" || short === "×" ? "" : " "}${short}`;
};

const DilutionCalculator = () => {
  const [mode, setMode] = useState<Mode>("stock");
  const [stockUnit, setStockUnit] = useState<StrengthUnit>("M");
  const [targetUnit, setTargetUnit] = useState<StrengthUnit>("mM");
  const [finalUnit, setFinalUnit] = useState<VolumeUnit>("mL");
  const [takenUnit, setTakenUnit] = useState<VolumeUnit>("mL");
  const [keepUnit, setKeepUnit] = useState<VolumeUnit>("mL");
  const { figure, clear } = useFigures({
    stock: "1",
    target: "50",
    final: "100",
    taken: "5",
    factor: "10",
    steps: "6",
    keep: "9",
  });

  const stock = figure("stock", { exclusiveMin: true });
  const target = figure("target", { exclusiveMin: true });
  const final = figure("final", { exclusiveMin: true });
  const taken = figure("taken", { exclusiveMin: true });
  const factor = figure("factor", { min: 1.01, max: 1e6 });
  const steps = figure("steps", { min: 1, max: 20, integer: true });
  const keep = figure("keep", { exclusiveMin: true });

  const canCompare = isComparable(stockUnit, targetUnit);
  const strong = stock.number && stock.number * strengthUnit(stockUnit).size;
  const weak = target.number && target.number * strengthUnit(targetUnit).size;
  const litres = final.number && final.number * sizeOf(VOLUME_UNITS, finalUnit);
  const used = taken.number && taken.number * sizeOf(VOLUME_UNITS, takenUnit);
  const kept = keep.number && keep.number * sizeOf(VOLUME_UNITS, keepUnit);

  const isTooWeak = Boolean(
    mode === "stock" && canCompare && strong && weak && weak > strong,
  );
  const isTooMuch = Boolean(
    mode === "result" && used && litres && used > litres,
  );
  const volume =
    mode === "stock" && canCompare && strong && weak && litres
      ? stockVolume(strong, weak, litres)
      : mode === "result" && !isTooMuch
        ? used
        : undefined;
  const series =
    mode === "series" && stock.number && factor.number && steps.number && kept
      ? planSeries(stock.number, factor.number, steps.number, kept)
      : undefined;
  const after =
    stock.number && volume && litres && (stock.number * volume) / litres;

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
          <AmountField
            label="Strength of the stock (C₁)"
            field={stock.props}
            unit={stockUnit}
            onUnit={setStockUnit}
            units={STRENGTH_UNITS}
          />
          {mode === "stock" && (
            <AmountField
              label="Strength you want (C₂)"
              field={{
                ...target.props,
                error:
                  target.error ??
                  (canCompare
                    ? isTooWeak
                      ? "This is stronger than the stock"
                      : undefined
                    : "This unit needs the molar mass to compare. Use the concentration converter first"),
              }}
              unit={targetUnit}
              onUnit={setTargetUnit}
              units={STRENGTH_UNITS}
            />
          )}
          {mode === "result" && (
            <AmountField
              label="Stock you take (V₁)"
              field={{
                ...taken.props,
                error:
                  taken.error ??
                  (isTooMuch
                    ? "This is more than the final volume"
                    : undefined),
              }}
              unit={takenUnit}
              onUnit={setTakenUnit}
              units={VOLUME_UNITS}
            />
          )}
          {mode !== "series" && (
            <AmountField
              label="Final volume (V₂)"
              field={final.props}
              unit={finalUnit}
              onUnit={setFinalUnit}
              units={VOLUME_UNITS}
            />
          )}
          {mode === "series" && (
            <>
              <div className="grid grid-cols-2 items-start gap-3">
                <NumberField
                  label="Weaker each time by"
                  {...factor.props}
                  suffix="×"
                  hint="10 for a tenfold series"
                />
                <NumberField label="Number of tubes" {...steps.props} />
              </div>
              <AmountField
                label="Diluent in each tube"
                field={keep.props}
                unit={keepUnit}
                onUnit={setKeepUnit}
                units={VOLUME_UNITS}
              />
            </>
          )}
          <FigureActions onClear={clear} />
        </>
      }
      results={
        volume && litres && after ? (
          <>
            <ResultHero
              label={mode === "stock" ? "Stock to take" : "New strength"}
              value={
                mode === "stock"
                  ? formatVolume(volume)
                  : withUnit(after, stockUnit)
              }
              note={
                mode === "stock"
                  ? `and fill up to ${formatVolume(litres)}`
                  : `${formatVolume(volume)} made up to ${formatVolume(litres)}`
              }
            />
            <ResultRows
              rows={[
                {
                  label: "Diluent, about",
                  value: formatVolume(litres - volume),
                },
                {
                  label: "Dilution factor",
                  value: `${formatFigures(litres / volume, 4)}×`,
                },
                {
                  label: "Stock in the total",
                  value: `1 in ${formatFigures(litres / volume, 4)}`,
                },
              ]}
            />
            {mode === "stock" && volume < 1e-6 && (
              <p className="text-sm leading-relaxed text-muted">
                Less than 1 µL is hard to measure. Make a weaker stock in
                between.
              </p>
            )}
            <Steps
              steps={[
                `Put about half of the diluent in a flask for ${formatVolume(litres)}.`,
                `Add ${formatVolume(volume)} of the stock with a pipette.`,
                `Fill up to ${formatVolume(litres)} and mix well.`,
              ]}
            />
          </>
        ) : series ? (
          <>
            <ResultHero
              label="Carry over each time"
              value={formatVolume(series.transfer)}
              note={`into ${formatVolume(series.diluent)} of diluent`}
            />
            <ResultRows
              rows={[
                {
                  label: "Last tube",
                  value: withUnit(
                    series.tubes[series.tubes.length - 1].strength,
                    stockUnit,
                  ),
                },
                {
                  label: "Diluent in total",
                  value: formatVolume(series.diluent * series.tubes.length),
                },
              ]}
            />
            <Steps
              title="How to do it"
              steps={[
                `Fill ${formatNumber(series.tubes.length)} tubes with ${formatVolume(series.diluent)} of diluent each.`,
                `Move ${formatVolume(series.transfer)} of the stock to tube 1 and mix.`,
                "Take a fresh tip, move the same volume from tube 1 to tube 2, and go on.",
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            Enter the strengths and volumes to see the plan
          </ResultEmpty>
        )
      }
      working={
        volume && litres && after && stock.number ? (
          <Working
            steps={[
              mode === "stock" && target.number
                ? {
                    label: "V₁ = C₂ × V₂ ÷ C₁",
                    sum: `${withUnit(target.number, targetUnit)} × ${formatVolume(litres)} ÷ ${withUnit(stock.number, stockUnit)}`,
                    result: formatVolume(volume),
                  }
                : {
                    label: "C₂ = C₁ × V₁ ÷ V₂",
                    sum: `${withUnit(stock.number, stockUnit)} × ${formatVolume(volume)} ÷ ${formatVolume(litres)}`,
                    result: withUnit(after, stockUnit),
                  },
              {
                label: "Diluent",
                sum: `${formatVolume(litres)} − ${formatVolume(volume)}`,
                result: formatVolume(litres - volume),
              },
            ]}
          />
        ) : (
          series && (
            <FigureTable
              caption="Every tube"
              head={["Tube", "Strength", "Weaker than stock"]}
              rows={series.tubes.map(({ step, strength, factor: times }) => [
                formatNumber(step),
                withUnit(strength, stockUnit),
                `${formatFigures(times, 4)}×`,
              ])}
              note="The last tube ends with a little more liquid than the others, because nothing is taken out of it."
            />
          )
        )
      }
    />
  );
};

export default DilutionCalculator;
