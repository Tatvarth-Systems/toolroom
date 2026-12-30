"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber } from "@/lib/money";

import { PipeFields, wallError } from "../_kit/pipe-fields";
import { useUnits } from "../_kit/use-units";
import { buoyancy, truckLoad, weighPipe } from "./logic";

const MODES = [
  { value: "weight", label: "Weight and trucks" },
  { value: "water", label: "Will it float?" },
] as const;

/** Pipe weight calculator: bare and coated weight, trucks for a lot, and uplift at a river crossing. */
const PipeWeightCalculator = () => {
  const [mode, setMode] = useState<"weight" | "water">("weight");
  const units = useUnits({
    diameter: ["610", "size"],
    wall: ["9.5", "size"],
    coating: ["3", "size"],
    coatingDensity: ["950", "density"],
    concrete: ["0", "size"],
    concreteDensity: ["3040", "density"],
    piece: ["12", "height"],
    count: ["170"],
    payload: ["25", "mass"],
    width: ["2.4", "height"],
    stack: ["2.4", "height"],
    water: ["1000", "density"],
    content: ["0", "density"],
    target: ["1.1"],
  });
  const { figure, show } = units;
  const diameter = figure("diameter", { exclusiveMin: true, max: 3000 });
  const wall = figure("wall", { exclusiveMin: true, max: 200 });
  const coating = figure("coating", { max: 100 });
  const coatingDensity = figure("coatingDensity", { max: 5000 });
  const concrete = figure("concrete", { max: 500 });
  const concreteDensity = figure("concreteDensity", { max: 6000 });
  const piece = figure("piece", { exclusiveMin: true, max: 100 });
  const count = figure("count", { integer: true, max: 1_000_000 });
  const payload = figure("payload", { exclusiveMin: true, max: 500 });
  const width = figure("width", { exclusiveMin: true, max: 10 });
  const stack = figure("stack", { exclusiveMin: true, max: 10 });
  const water = figure("water", { min: 900, max: 1500 });
  const content = figure("content", { max: 2000 });
  const target = figure("target", { min: 1, max: 3 });

  const layers = diameter.number &&
    wall.number &&
    !wallError(diameter.number, wall.number) && {
      diameter: diameter.number,
      wall: wall.number,
      coating: coating.number ?? 0,
      coatingDensity: coatingDensity.number ?? 0,
      concrete: concrete.number ?? 0,
      concreteDensity: concreteDensity.number ?? 0,
    };
  const weight = layers && weighPipe(layers);
  const pieceTonnes =
    weight && piece.number ? (weight.total * piece.number) / 1000 : 0;
  const load =
    weight &&
    pieceTonnes &&
    payload.number &&
    width.number &&
    stack.number &&
    truckLoad(
      { outside: weight.outside, pieceTonnes },
      { payload: payload.number, width: width.number, height: stack.number },
    );
  const lift =
    layers &&
    water.number &&
    target.number &&
    buoyancy(layers, water.number, content.number ?? 0, target.number);
  const checks: Check[] = lift
    ? lift.ratio >= target.number!
      ? [
          {
            level: "good",
            text: `Heavy enough for the ratio of ${formatNumber(target.number!)} that you asked for.`,
          },
        ]
      : [
          {
            level: lift.net < 0 ? "missing" : "advice",
            text:
              lift.needed === undefined
                ? "This concrete can't reach the ratio. Use heavier concrete or separate weights."
                : `For a ratio of ${formatNumber(target.number!)}, it needs ${show(lift.needed, "size", units.system === "us" ? 2 : 0)} of concrete.`,
          },
        ]
    : [];

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="flex flex-wrap gap-3">
            <SegmentedControl
              label="What to find"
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
            <NumberField
              label="Plastic coating"
              hint="About 3 mm for 3LPE, 0.4 mm for FBE, 0 for bare pipe"
              {...coating.props}
            />
            <NumberField
              label="Density of the coating"
              hint="About 950 kg/m³ for polyethylene, 1,450 for FBE"
              {...coatingDensity.props}
            />
            <NumberField
              label="Concrete coating"
              hint="0 if there is none"
              {...concrete.props}
            />
            <NumberField
              label="Density of the concrete"
              {...concreteDensity.props}
            />
            {mode === "weight" ? (
              <>
                <NumberField label="Length of one pipe" {...piece.props} />
                <NumberField label="Number of pipes" {...count.props} />
                <NumberField label="Payload of the truck" {...payload.props} />
                <NumberField
                  label="Width for the load"
                  hint="Between the side posts"
                  {...width.props}
                />
                <NumberField label="Height for the load" {...stack.props} />
              </>
            ) : (
              <>
                <NumberField
                  label="Density of the water"
                  hint="1,000 for a river, 1,025 for the sea, more for mud"
                  {...water.props}
                />
                <NumberField
                  label="Density inside the pipe"
                  hint="0 for an empty pipe or gas, the worst case"
                  {...content.props}
                />
                <NumberField
                  label="Weight ÷ lift you need"
                  hint="Take it from the design basis"
                  {...target.props}
                />
              </>
            )}
          </div>
          <FigureActions onClear={units.clear} />
        </>
      }
      results={
        !weight ? (
          <ResultEmpty>Enter the size and the wall</ResultEmpty>
        ) : mode === "weight" ? (
          <>
            <ResultHero
              label="Weight of the pipe"
              value={show(weight.total, "weight", 1)}
              note={
                pieceTonnes
                  ? `${show(pieceTonnes, "mass")} for one pipe`
                  : undefined
              }
            />
            <ResultRows
              rows={[
                { label: "Steel", value: show(weight.steel, "weight") },
                ...(weight.plastic
                  ? [
                      {
                        label: "Plastic coating",
                        value: show(weight.plastic, "weight"),
                      },
                    ]
                  : []),
                ...(weight.stone
                  ? [
                      {
                        label: "Concrete",
                        value: show(weight.stone, "weight"),
                      },
                    ]
                  : []),
                {
                  label: "Outside diameter with coating",
                  value: show(
                    weight.outside,
                    "size",
                    units.system === "us" ? 2 : 0,
                  ),
                },
                ...(pieceTonnes && count.number
                  ? [
                      {
                        label: `All ${formatNumber(count.number)} pipes`,
                        value: show(pieceTonnes * count.number, "mass", 1),
                        strong: true,
                      },
                    ]
                  : []),
                ...(load
                  ? [
                      {
                        label: "Pipes on one truck",
                        value: `${formatNumber(load.pipes)} (${load.byWeight <= load.bySpace ? "weight" : "space"} decides)`,
                      },
                      ...(count.number && load.pipes
                        ? [
                            {
                              label: "Trucks",
                              value: formatNumber(
                                Math.ceil(count.number / load.pipes),
                              ),
                              strong: true,
                            },
                          ]
                        : []),
                    ]
                  : []),
              ]}
            />
            {load && !load.pipes && (
              <CheckList
                checks={[
                  {
                    level: "missing",
                    text: "One pipe is too heavy or too wide for this truck.",
                  },
                ]}
              />
            )}
          </>
        ) : lift ? (
          <>
            <ResultHero
              label={lift.net < 0 ? "It floats" : "It sinks"}
              value={show(Math.abs(lift.net), "weight", 1)}
              tone={lift.net < 0 ? "bad" : "default"}
              note={
                lift.net < 0
                  ? "This much is missing before it stays down"
                  : "This much weight is left under water"
              }
            />
            <ResultRows
              rows={[
                {
                  label: "Weight with what is inside",
                  value: show(lift.weight, "weight", 1),
                },
                {
                  label: "Lift of the water",
                  value: show(lift.lift, "weight", 1),
                },
                {
                  label: "Weight ÷ lift",
                  value: formatNumber(lift.ratio, 3),
                  strong: true,
                },
              ]}
            />
            <CheckList checks={checks} />
          </>
        ) : (
          <ResultEmpty>
            Enter the density of the water and the ratio
          </ResultEmpty>
        )
      }
      working={
        layers &&
        weight && (
          <Working
            steps={[
              {
                label: "Steel = 0.02466 × (diameter − wall) × wall",
                sum: `0.02466 × (${formatNumber(layers.diameter, 1)} − ${formatNumber(layers.wall, 2)}) × ${formatNumber(layers.wall, 2)}`,
                result: `${formatNumber(weight.steel, 2)} kg/m`,
              },
              ...(mode === "water" && lift
                ? [
                    {
                      label: "Lift = area of the whole pipe × density of water",
                      sum: `π ÷ 4 × (${formatNumber(weight.outside / 1000, 4)} m)² × ${formatNumber(water.number!, 0)}`,
                      result: `${formatNumber(lift.lift, 1)} kg/m`,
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

export default PipeWeightCalculator;
