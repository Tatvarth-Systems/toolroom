"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber } from "@/lib/money";

import { PipeFields, wallError } from "../_kit/pipe-fields";
import { useUnits } from "../_kit/use-units";
import { gasHeld, lineFill, movement, writeHours } from "./logic";

const MODES = [
  { value: "liquid", label: "Oil, fuel or water" },
  { value: "gas", label: "Natural gas" },
] as const;

/** Pipeline volume calculator: line fill and batch timing for liquids, and gas held or vented in a section. */
const PipelineVolumeCalculator = () => {
  const [mode, setMode] = useState<"liquid" | "gas">("liquid");
  const units = useUnits({
    diameter: ["457", "size"],
    wall: ["7.1", "size"],
    length: ["85", "distance"],
    flow: ["900", "flow"],
    batch: ["5000", "volume"],
    pressure: ["60", "pressure"],
    left: ["0", "pressure"],
    temperature: ["30", "temperature"],
    gravity: ["0.6"],
  });
  const { figure, show } = units;
  const diameter = figure("diameter", { exclusiveMin: true, max: 3000 });
  const wall = figure("wall", { exclusiveMin: true, max: 200 });
  const length = figure("length", { exclusiveMin: true, max: 20_000 });
  const flow = figure("flow", { exclusiveMin: true });
  const batch = figure("batch");
  const pressure = figure("pressure", { max: 250 });
  const left = figure("left", { max: 250 });
  const temperature = figure("temperature", { min: -20, max: 100 });
  const gravity = figure("gravity", { min: 0.55, max: 1 });

  const section = diameter.number &&
    wall.number &&
    length.number &&
    !wallError(diameter.number, wall.number) && {
      diameter: diameter.number,
      wall: wall.number,
      length: length.number,
    };
  const fill = section && lineFill(section);
  const moving =
    section && flow.number && movement(section, flow.number, batch.number);
  /** Works out the gas at a pressure. */
  const heldAt = (gauge?: number) =>
    fill &&
    gauge !== undefined &&
    temperature.number !== undefined &&
    gravity.number
      ? gasHeld(fill.total, gauge, temperature.number, gravity.number)
      : undefined;
  const held = heldAt(pressure.number);
  const rest = heldAt(left.number);
  const isRise =
    left.number !== undefined &&
    pressure.number !== undefined &&
    left.number > pressure.number;

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="flex flex-wrap gap-3">
            <SegmentedControl
              label="What is in the pipe"
              options={MODES}
              value={mode}
              onChange={setMode}
            />
            {units.picker}
          </div>
          <PipeFields
            diameter={diameter}
            wall={wall}
            onSize={(value) => units.put("diameter", value)}
          />
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField label="Length of the section" {...length.props} />
            {mode === "liquid" ? (
              <>
                <NumberField label="Flow (optional)" {...flow.props} />
                <NumberField
                  label="Size of a batch (optional)"
                  {...batch.props}
                />
              </>
            ) : (
              <>
                <NumberField
                  label="Pressure in the section"
                  hint="By gauge, the average of both ends"
                  {...pressure.props}
                />
                <NumberField
                  label="Pressure after venting"
                  hint="0 for a full blowdown"
                  {...left.props}
                  error={
                    left.props.error ??
                    (isRise ? "Must be below the first pressure" : undefined)
                  }
                />
                <NumberField
                  label="Gas temperature"
                  allowNegative
                  {...temperature.props}
                />
                <NumberField
                  label="Gas gravity (air = 1)"
                  hint="0.55 for pure methane, 0.58 to 0.65 for most pipeline gas"
                  {...gravity.props}
                />
              </>
            )}
          </div>
          <FigureActions onClear={units.clear} />
        </>
      }
      results={
        !fill ? (
          <ResultEmpty>Enter the pipe and the length</ResultEmpty>
        ) : mode === "liquid" ? (
          <>
            <ResultHero
              label="Line fill"
              value={show(fill.total, "volume", 0)}
              note={`${formatNumber(fill.total, 0)} KL`}
            />
            <ResultRows
              rows={[
                {
                  label: `For each ${units.symbol("distance")}`,
                  value: `${formatNumber(
                    units.system === "us"
                      ? (fill.perKm * 1.609344) / 0.158987294928
                      : fill.perKm,
                    1,
                  )} ${units.symbol("volume")}`,
                },
                ...(moving
                  ? [
                      {
                        label: "Speed of the product",
                        value: show(moving.speed, "speed"),
                      },
                      {
                        label: "Time from one end to the other",
                        value: writeHours(moving.hours),
                        strong: true,
                      },
                      ...(batch.number
                        ? [
                            {
                              label: "The batch is this long",
                              value: show(moving.batchKm, "distance", 1),
                            },
                            {
                              label: "The batch passes a point in",
                              value: writeHours(moving.batchHours),
                            },
                            {
                              label: "Its tail arrives after",
                              value: writeHours(
                                moving.hours + moving.batchHours,
                              ),
                            },
                          ]
                        : []),
                    ]
                  : []),
              ]}
            />
          </>
        ) : held && rest && !isRise ? (
          <>
            <ResultHero
              label={
                left.number ? "Gas released" : "Gas released by a full blowdown"
              }
              value={show(held.volume - rest.volume, "gasVolume", 0)}
              note={`${show((held.mass - rest.mass) / 1000, "mass", 1)} of gas`}
            />
            <ResultRows
              rows={[
                {
                  label: "Gas in the section now",
                  value: show(held.volume, "gasVolume", 0),
                },
                {
                  label: "Gas left afterwards",
                  value: show(rest.volume, "gasVolume", 0),
                },
                {
                  label: "Space inside the pipe",
                  value: show(fill.total, "volume", 0),
                },
                {
                  label: "Compressibility factor Z",
                  value: formatNumber(held.z, 3),
                },
              ]}
            />
            <p className="text-xs leading-relaxed text-muted">
              Counted at 15 °C and 1.01325 bar.
            </p>
          </>
        ) : (
          <ResultEmpty>
            Enter both pressures, the temperature and the gravity
          </ResultEmpty>
        )
      }
      working={
        section &&
        fill && (
          <Working
            steps={[
              {
                label: "Inside diameter",
                sum: `${formatNumber(section.diameter, 1)} − 2 × ${formatNumber(section.wall, 2)}`,
                result: `${formatNumber(section.diameter - 2 * section.wall, 1)} mm`,
              },
              {
                label: "Space inside",
                sum: `π ÷ 4 × (${formatNumber((section.diameter - 2 * section.wall) / 1000, 4)} m)² × ${formatNumber(section.length * 1000, 0)} m`,
                result: `${formatNumber(fill.total, 0)} m³`,
              },
              ...(mode === "liquid" && moving
                ? [
                    {
                      label: "Time through the section",
                      sum: `${formatNumber(fill.total, 0)} m³ ÷ ${formatNumber(flow.number!, 0)} m³/h`,
                      result: `${formatNumber(moving.hours, 2)} h`,
                    },
                  ]
                : []),
              ...(mode === "gas" && held
                ? [
                    {
                      label: "Gas at 15 °C and 1.01325 bar",
                      sum: `${formatNumber(fill.total, 0)} × ${formatNumber(pressure.number! + 1.01325, 2)} ÷ 1.01325 × 288.15 ÷ ${formatNumber(temperature.number! + 273.15, 2)} ÷ ${formatNumber(held.z, 3)}`,
                      result: `${formatNumber(held.volume, 0)} m³`,
                    },
                  ]
                : []),
            ]}
          />
        )
      }
    />
  );
};

export default PipelineVolumeCalculator;
