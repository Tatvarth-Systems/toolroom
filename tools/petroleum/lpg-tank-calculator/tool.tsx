"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";
import { SafetyNote } from "@/tools/chemistry/_kit/safety-note";

import { ENDS, litresAt, type Tank } from "../_kit/tank-shapes";
import { fillingDensity, LIMITS, tankOf } from "./logic";

const LEVELS = [
  { value: "percent", label: "Gauge in %" },
  { value: "height", label: "Height of the liquid" },
] as const;

/** Bar in 1 kg/cm². */
const KGF = 0.980665;

/** Tonnes of LPG in a tank from the level, and how much more it may take. */
const LpgTankCalculator = () => {
  const [level, setLevel] = useState<"percent" | "height">("percent");
  const [ends, setEnds] = useState("elliptical");
  const { figure, clear } = useFigures({
    capacity: "20000",
    percent: "45",
    diameter: "200",
    length: "570",
    height: "92",
    density: "540",
    celsius: "30",
    pressure: "6",
    licensed: "",
    daily: "800",
    order: "20",
  });
  const size = { exclusiveMin: true, max: 10_000 };
  const capacity = figure("capacity", { exclusiveMin: true, max: 1e8 });
  const percent = figure("percent", { max: 100 });
  const diameter = figure("diameter", size);
  const length = figure("length", size);
  const height = figure("height", { max: 10_000 });
  const density = figure("density", { min: LIMITS.least, max: LIMITS.most });
  const celsius = figure("celsius", {
    min: LIMITS.coldest,
    max: LIMITS.hottest,
  });
  const pressure = figure("pressure", { max: 20 });
  const licensed = figure("licensed", { exclusiveMin: true, max: 1e5 });
  const daily = figure("daily", { exclusiveMin: true, max: 1e7 });
  const order = figure("order", { max: 85 });
  const isHigh =
    height.number !== undefined &&
    diameter.number !== undefined &&
    height.number > diameter.number;
  const shape: Tank | undefined =
    diameter.number && length.number
      ? {
          shape: "lying",
          diameter: diameter.number / 100,
          length: length.number / 100,
          end: ENDS.find(({ value }) => value === ends)!.depth,
        }
      : undefined;

  /** Finds the capacity and the share of liquid in the chosen way. */
  const readLevel = () => {
    if (level === "percent")
      return capacity.number && percent.number !== undefined
        ? { capacity: capacity.number, percent: percent.number }
        : undefined;
    if (!shape || !diameter.number || height.number === undefined || isHigh)
      return undefined;
    const full = litresAt(shape, diameter.number / 100);
    return {
      capacity: full,
      percent: (litresAt(shape, height.number / 100) / full) * 100,
    };
  };
  const filled = readLevel();
  const tank =
    filled &&
    density.number &&
    celsius.number !== undefined &&
    pressure.number !== undefined
      ? tankOf({
          ...filled,
          at15: density.number,
          celsius: celsius.number,
          gauge: pressure.number * KGF,
        })
      : undefined;
  const most = tank
    ? Math.min(tank.most, (licensed.number ?? Infinity) * 1000)
    : 0;
  const room = tank ? most - tank.total : 0;
  const orderMass =
    tank && filled && order.number !== undefined
      ? (filled.capacity * order.number * tank.density) / 100 / 1000
      : undefined;
  const days =
    tank && daily.number && orderMass !== undefined
      ? Math.floor((tank.liquid - orderMass) / daily.number)
      : undefined;
  /** Writes kg as tonnes. */
  const tonnes = (mass: number) => `${formatNumber(mass / 1000, 2)} t`;
  const checks: Check[] = tank
    ? [
        ...(room < 0
          ? [
              {
                level: "missing" as const,
                text: `The tank holds ${tonnes(-room)} more than the limit. Don't add any, and call your supplier.`,
              },
            ]
          : []),
        ...(tank.hotPercent >= 97
          ? [
              {
                level: "missing" as const,
                text: "At 55 °C the liquid would fill nearly the whole tank. Nothing can then hold it back but the relief valve.",
              },
            ]
          : []),
        ...(days !== undefined && days <= 0
          ? [
              {
                level: "advice" as const,
                text: "The level is at or below your order level.",
              },
            ]
          : []),
      ]
    : [];

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <SelectField
                label="Level is read as"
                value={level}
                onChange={(value) => setLevel(value as typeof level)}
                options={LEVELS}
              />
              {level === "percent" ? (
                <>
                  <NumberField
                    label="Level now"
                    suffix="%"
                    {...percent.props}
                  />
                  <NumberField
                    label="Water capacity of the tank"
                    suffix="litres"
                    hint="On the name plate"
                    {...capacity.props}
                  />
                </>
              ) : (
                <>
                  <NumberField
                    label="Height of the liquid"
                    suffix="cm"
                    {...height.props}
                    error={
                      height.props.error ??
                      (isHigh ? "Higher than the tank" : undefined)
                    }
                  />
                  <NumberField
                    label="Inside diameter"
                    suffix="cm"
                    {...diameter.props}
                  />
                  <NumberField
                    label="Straight length, inside"
                    suffix="cm"
                    {...length.props}
                  />
                  <SelectField
                    label="Ends"
                    value={ends}
                    onChange={setEnds}
                    options={ENDS}
                  />
                </>
              )}
              <NumberField
                label="Density at 15°C"
                suffix="kg/m³"
                hint="On the delivery papers"
                {...density.props}
              />
              <NumberField
                label="Temperature of the liquid"
                suffix="°C"
                allowNegative
                {...celsius.props}
              />
              <NumberField
                label="Pressure on the gauge"
                suffix="kg/cm²"
                {...pressure.props}
              />
              <NumberField
                label="Licensed quantity (optional)"
                suffix="tonnes"
                {...licensed.props}
              />
              <NumberField
                label="Used in a day (optional)"
                suffix="kg"
                {...daily.props}
              />
              <NumberField label="Order again at" suffix="%" {...order.props} />
            </div>
            <FigureActions onClear={clear} />
          </>
        }
        results={
          tank && filled ? (
            <>
              <ResultHero
                label="LPG in the tank"
                value={tonnes(tank.total)}
                note={
                  level === "height"
                    ? `${formatNumber(filled.percent, 1)}% of ${formatNumber(filled.capacity, 0)} litres`
                    : undefined
                }
                tone={room < 0 ? "bad" : "default"}
              />
              <ResultRows
                rows={[
                  { label: "Liquid", value: tonnes(tank.liquid) },
                  { label: "Vapour above it", value: tonnes(tank.vapour) },
                  { label: "The most it may hold", value: tonnes(most) },
                  {
                    label: "Level at that limit today",
                    value: `${formatNumber((tank.mostPercent * most) / tank.most, 1)}%`,
                  },
                  {
                    label: "Room for a delivery",
                    value: tonnes(Math.max(0, room)),
                    strong: true,
                  },
                  ...(days === undefined
                    ? []
                    : [
                        {
                          label: `Days until ${formatNumber(order.number!)}%`,
                          value: formatNumber(Math.max(0, days)),
                        },
                      ]),
                ]}
              />
              <CheckList checks={checks} />
            </>
          ) : (
            <ResultEmpty>Enter the tank, the level and the gas</ResultEmpty>
          )
        }
        working={
          tank &&
          filled && (
            <Working
              steps={[
                {
                  label: `Density at ${formatNumber(celsius.number!, 1)}°C`,
                  sum: `${formatNumber(density.number!, 1)} kg/m³ at 15°C, propane and butane mixed`,
                  result: `${formatNumber(tank.density, 1)} kg/m³`,
                },
                {
                  label: "Liquid = capacity × level × density",
                  sum: `${formatNumber(filled.capacity, 0)} L × ${formatNumber(filled.percent, 1)}% × ${formatNumber(tank.density, 1)} ÷ 1,000`,
                  result: `${formatNumber(tank.liquid, 0)} kg`,
                },
                {
                  label: "Limit = weight of water × filling density",
                  sum: `${formatNumber(filled.capacity, 0)} L × 0.9991 × ${fillingDensity(density.number!)}%`,
                  result: `${formatNumber(tank.most, 0)} kg`,
                },
              ]}
            />
          )
        }
      />
      <SafetyNote>
        For planning. The licensed quantity, the marks on the tank and your
        supplier&apos;s rules come first, and trained people do the filling.
      </SafetyNote>
    </div>
  );
};

export default LpgTankCalculator;
