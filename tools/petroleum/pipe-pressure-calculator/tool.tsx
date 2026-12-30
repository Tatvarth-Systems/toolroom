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
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";
import { SafetyNote } from "@/tools/chemistry/_kit/safety-note";

import { PipeFields, wallError } from "../_kit/pipe-fields";
import { GRADES } from "../_kit/pipes";
import { useUnits } from "../_kit/use-units";
import { allowedPressure, LINES, neededWall, stressAt } from "./logic";

const MODES = [
  { value: "pressure", label: "Allowed pressure" },
  { value: "wall", label: "Needed wall" },
] as const;

/** Pipe pressure calculator: allowed pressure or needed wall by Barlow's formula with the design factor. */
const PipePressureCalculator = () => {
  const [mode, setMode] = useState<"pressure" | "wall">("pressure");
  const [grade, setGrade] = useState("X65");
  const [line, setLine] = useState("1");
  const units = useUnits({
    diameter: ["610", "size"],
    wall: ["9.5", "size"],
    allowance: ["0", "size"],
    joint: ["1"],
    factor: ["0.72"],
    pressure: ["75", "pressure"],
    design: ["98", "pressure"],
  });
  const { figure, show } = units;
  const diameter = figure("diameter", { exclusiveMin: true, max: 3000 });
  const wall = figure("wall", { exclusiveMin: true, max: 200 });
  const allowance = figure("allowance", { max: 50 });
  const joint = figure("joint", { exclusiveMin: true, max: 1 });
  const ownFactor = figure("factor", { exclusiveMin: true, max: 1 });
  const pressure = figure("pressure", { max: 2000 });
  const design = figure("design", { exclusiveMin: true, max: 2000 });

  const steel = GRADES.find(({ value }) => value === grade)!;
  const picked = LINES.find(({ value }) => value === line)!;
  const factor = picked.factor ?? ownFactor.number;
  const base = diameter.number &&
    factor &&
    joint.number && {
      diameter: diameter.number,
      allowance: allowance.number ?? 0,
      yield: steel.yield,
      factor,
      joint: joint.number,
    };
  const isThin =
    wall.number !== undefined && wall.number > (allowance.number ?? 0);
  const pipe = base &&
    wall.number &&
    isThin &&
    !wallError(diameter.number, wall.number) && { ...base, wall: wall.number };
  const allowed = pipe && allowedPressure(pipe);
  const needed = base && design.number && neededWall(design.number, base);
  const stress = pipe && pressure.number && stressAt(pressure.number, pipe);
  const testBar = allowed && allowed.design * picked.test;
  const checks: Check[] =
    allowed && testBar && mode === "pressure"
      ? [
          ...(stress && pressure.number
            ? [
                pressure.number > allowed.design * 1.0001
                  ? {
                      level: "missing" as const,
                      text: `${show(pressure.number, "pressure", 1)} is above the allowed pressure.`,
                    }
                  : {
                      level: "good" as const,
                      text: `${show(pressure.number, "pressure", 1)} is below the allowed pressure.`,
                    },
              ]
            : []),
          ...(testBar > allowed.testCap
            ? [
                {
                  level: "advice" as const,
                  text: "The test pressure would stress the pipe above 95% of its yield strength. The design pressure has to come down, or the wall has to grow.",
                },
              ]
            : []),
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
            wall={mode === "pressure" ? wall : undefined}
            onSize={(value) => units.put("diameter", value)}
          />
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <SelectField
              label="Steel grade (API 5L)"
              value={grade}
              onChange={setGrade}
              options={GRADES}
              hint={`Yields at ${steel.yield} MPa or more`}
            />
            <SelectField
              label="Line and design factor"
              value={line}
              onChange={setLine}
              options={LINES}
              hint="Class 1 is open country, class 4 has tall buildings"
            />
            {!picked.factor && (
              <NumberField label="Design factor" {...ownFactor.props} />
            )}
            {mode === "pressure" ? (
              <NumberField
                label="Pressure in the line (optional)"
                {...pressure.props}
              />
            ) : (
              <NumberField label="Design pressure" {...design.props} />
            )}
            <NumberField
              label="Joint factor"
              hint="1 for seamless, ERW and SAW pipe; less for some old pipe"
              {...joint.props}
            />
            <NumberField
              label="Corrosion allowance"
              hint="0 if there is none"
              {...allowance.props}
            />
          </div>
          <FigureActions onClear={units.clear} />
        </>
      }
      results={
        <>
          {mode === "pressure" ? (
            allowed && testBar ? (
              <>
                <ResultHero
                  label="Allowed pressure by design"
                  value={show(allowed.design, "pressure", 1)}
                  note={`At ${formatNumber(factor! * 100, 1)}% of yield, for steel below 120 °C`}
                />
                <ResultRows
                  rows={[
                    ...(stress
                      ? [
                          {
                            label: "Hoop stress at your pressure",
                            value: `${formatNumber(stress.stress, 0)} MPa, ${formatNumber(stress.percent, 1)}% of yield`,
                          },
                        ]
                      : []),
                    {
                      label: `Test pressure, ${picked.test} × design`,
                      value: show(testBar, "pressure", 1),
                    },
                    {
                      label: "Pressure at 95% of yield",
                      value: show(allowed.testCap, "pressure", 1),
                    },
                    {
                      label: "Pressure at yield",
                      value: show(allowed.atYield, "pressure", 1),
                    },
                  ]}
                />
                <CheckList checks={checks} />
              </>
            ) : (
              <ResultEmpty>
                {wall.number !== undefined && !isThin
                  ? "The allowance uses up the whole wall"
                  : "Enter the pipe"}
              </ResultEmpty>
            )
          ) : needed ? (
            <>
              <ResultHero
                label="Needed wall thickness"
                value={show(needed.wall, "size", units.system === "us" ? 3 : 2)}
                note={
                  needed.next
                    ? `Next usual thickness: ${show(needed.next, "size", units.system === "us" ? 3 : 1)}`
                    : "Thicker than usual line pipe. Look at a higher grade."
                }
              />
              <ResultRows
                rows={[
                  {
                    label: `Test pressure, ${picked.test} × design`,
                    value: show(design.number! * picked.test, "pressure", 1),
                  },
                ]}
              />
            </>
          ) : (
            <ResultEmpty>Enter the pipe and the design pressure</ResultEmpty>
          )}
          <SafetyNote>
            For checking, not for approval. It covers internal pressure only.
            Traffic, bends, soil, dents and corrosion need their own checks by
            the engineer in charge.
          </SafetyNote>
        </>
      }
      working={
        mode === "pressure"
          ? pipe &&
            allowed && (
              <Working
                steps={[
                  {
                    label: "Allowed pressure = 2 × SMYS × wall × F × E ÷ D",
                    sum: `2 × ${steel.yield} × ${formatNumber(allowed.net, 3)} × ${pipe.factor} × ${pipe.joint} ÷ ${formatNumber(pipe.diameter, 1)}`,
                    result: `${formatNumber(allowed.design / 10, 3)} MPa`,
                  },
                  {
                    label: "In your unit",
                    sum: `${formatNumber(allowed.design / 10, 3)} MPa`,
                    result: show(allowed.design, "pressure", 1),
                  },
                ]}
              />
            )
          : base &&
            needed && (
              <Working
                steps={[
                  {
                    label: "Wall = P × D ÷ (2 × SMYS × F × E)",
                    sum: `${formatNumber(design.number! / 10, 3)} × ${formatNumber(base.diameter, 1)} ÷ (2 × ${steel.yield} × ${base.factor} × ${base.joint})`,
                    result: `${formatNumber(needed.bare, 2)} mm`,
                  },
                  {
                    label: "Plus corrosion allowance",
                    sum: `${formatNumber(needed.bare, 2)} + ${formatNumber(base.allowance, 2)}`,
                    result: `${formatNumber(needed.wall, 2)} mm`,
                  },
                ]}
              />
            )
      }
    />
  );
};

export default PipePressureCalculator;
