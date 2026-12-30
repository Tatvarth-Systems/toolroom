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
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";
import { SafetyNote } from "@/tools/chemistry/_kit/safety-note";

import { PipeFields, wallError } from "../_kit/pipe-fields";
import { GRADES } from "../_kit/pipes";
import { useUnits } from "../_kit/use-units";
import { LINES } from "../pipe-pressure-calculator/logic";
import { corrodedStrength, longestAllowed } from "./logic";

/** Checks measured metal loss on a steel pipeline with the original and the modified B31G method. */
const CorrodedPipeStrengthCalculator = () => {
  const [grade, setGrade] = useState("X52");
  const [line, setLine] = useState("1");
  const units = useUnits({
    diameter: ["457", "size"],
    wall: ["7.1", "size"],
    depth: ["2.8", "size"],
    length: ["160", "size"],
    factor: ["0.72"],
    pressure: ["70", "pressure"],
  });
  const { figure, show } = units;
  const diameter = figure("diameter", { exclusiveMin: true, max: 3000 });
  const wall = figure("wall", { exclusiveMin: true, max: 200 });
  const depth = figure("depth", { exclusiveMin: true, max: 200 });
  const length = figure("length", { exclusiveMin: true, max: 100_000 });
  const ownFactor = figure("factor", { exclusiveMin: true, max: 1 });
  const pressure = figure("pressure", { exclusiveMin: true, max: 2000 });

  const steel = GRADES.find(({ value }) => value === grade)!;
  const factor =
    LINES.find(({ value }) => value === line)!.factor ?? ownFactor.number;
  const isThrough = Boolean(
    wall.number && depth.number && depth.number >= wall.number,
  );
  const defect = diameter.number &&
    wall.number &&
    depth.number &&
    length.number &&
    factor &&
    !isThrough &&
    !wallError(diameter.number, wall.number) && {
      diameter: diameter.number,
      wall: wall.number,
      depth: depth.number,
      length: length.number,
      yield: steel.yield,
      factor,
    };
  const result = defect && corrodedStrength(defect);
  const longest = defect && longestAllowed(defect);
  const lowest = result
    ? Math.min(result.original, result.modified)
    : undefined;
  const isDeep = result && result.verdict === "deep";
  const isHigh =
    result && pressure.number !== undefined && pressure.number > lowest!;
  const checks: Check[] = result
    ? [
        ...(isDeep
          ? [
              {
                level: "missing" as const,
                text: "80% or more of the wall is gone. The method calls for repair or replacement, whatever the pressure.",
              },
            ]
          : []),
        ...(pressure.number !== undefined
          ? [
              isHigh
                ? {
                    level: "missing" as const,
                    text: `${show(pressure.number, "pressure", 1)} is above the result. Report it to the engineer in charge without delay.`,
                  }
                : {
                    level: "good" as const,
                    text: `${show(pressure.number, "pressure", 1)} is not above the result.`,
                  },
            ]
          : []),
        ...(result.verdict === "shallow"
          ? [
              {
                level: "advice" as const,
                text: "The method doesn't lower the pressure for corrosion up to 10% of the wall. Stop the corrosion and keep the record.",
              },
            ]
          : []),
      ]
    : [];
  const share = result && formatNumber(result.share * 100, 1);

  return (
    <CalculatorLayout
      inputs={
        <>
          {units.picker}
          <PipeFields
            diameter={diameter}
            wall={wall}
            onSize={(value) => units.put("diameter", value)}
          />
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label="Deepest metal loss"
              hint="Measured from the original surface"
              {...depth.props}
              error={
                depth.props.error ??
                (isThrough ? "Must be less than the wall" : undefined)
              }
            />
            <NumberField
              label="Length along the pipe"
              hint="Pits close together count as one area"
              {...length.props}
            />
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
            />
            {line === "own" && (
              <NumberField label="Design factor" {...ownFactor.props} />
            )}
            <NumberField
              label="Pressure in the line (optional)"
              {...pressure.props}
            />
          </div>
          <FigureActions onClear={units.clear} />
        </>
      }
      results={
        <>
          {result ? (
            <>
              <ResultHero
                label="Pressure by the stricter method"
                value={show(lowest!, "pressure", 1)}
                note={
                  isDeep
                    ? "Too deep to keep, even at this pressure"
                    : lowest! < result.design - 1e-6
                      ? "Lower than the design pressure of the pipe"
                      : "The full design pressure of the pipe"
                }
                tone={isDeep || isHigh ? "bad" : "default"}
              />
              <ResultRows
                rows={[
                  { label: "Metal lost", value: `${share}% of the wall` },
                  {
                    label: "Design pressure without corrosion",
                    value: show(result.design, "pressure", 1),
                  },
                  {
                    label: "By the original B31G",
                    value: show(result.original, "pressure", 1),
                  },
                  {
                    label: "By the modified B31G",
                    value: show(result.modified, "pressure", 1),
                  },
                  {
                    label: "Estimated burst, modified method",
                    value: show(result.failure, "pressure", 1),
                  },
                  {
                    label: "Longest at this depth with no cut, original",
                    value:
                      longest === undefined || longest === false
                        ? "Any length"
                        : show(longest, "size", units.system === "us" ? 2 : 0),
                  },
                ]}
              />
              <CheckList checks={checks} />
            </>
          ) : (
            <ResultEmpty>Enter the pipe and the corroded area</ResultEmpty>
          )}
          <SafetyNote>
            For a first check, not for a decision. Only for smooth corrosion in
            the body of the pipe. Not for cracks, dents, gouges, or corrosion on
            a weld. The integrity engineer decides on pressure and repair.
          </SafetyNote>
        </>
      }
      working={
        result &&
        defect && (
          <Working
            steps={[
              {
                label: "Design pressure = 2 × SMYS × t × F ÷ D",
                sum: `2 × ${steel.yield} × ${formatNumber(defect.wall, 2)} × ${defect.factor} ÷ ${formatNumber(defect.diameter, 1)}`,
                result: show(result.design, "pressure", 1),
              },
              {
                label: "A = 0.893 × L ÷ √(D × t)",
                sum: `0.893 × ${formatNumber(defect.length, 1)} ÷ √(${formatNumber(defect.diameter, 1)} × ${formatNumber(defect.wall, 2)})`,
                result: formatNumber(result.a, 3),
              },
              ...(result.verdict === "shallow"
                ? []
                : [
                    result.a <= 4
                      ? {
                          label:
                            "Original: 1.1 × P × (1 − ⅔ d/t) ÷ (1 − ⅔ d/t ÷ √(A² + 1)), at most P",
                          sum: `with d/t = ${formatNumber(result.share, 3)}`,
                          result: show(result.original, "pressure", 1),
                        }
                      : {
                          label:
                            "Original, as A is above 4: 1.1 × P × (1 − d/t), at most P",
                          sum: `with d/t = ${formatNumber(result.share, 3)}`,
                          result: show(result.original, "pressure", 1),
                        },
                    {
                      label:
                        "Modified: 2t ÷ D × (SMYS + 69) × (1 − 0.85 d/t) ÷ (1 − 0.85 d/t ÷ M) × F, at most P",
                      sum: `with M = ${formatNumber(result.bulge, 3)}`,
                      result: show(result.modified, "pressure", 1),
                    },
                  ]),
            ]}
          />
        )
      }
    />
  );
};

export default CorrodedPipeStrengthCalculator;
