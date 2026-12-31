"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList } from "@/components/tool/check-list";
import { FigureActions } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { Checkbox } from "@/components/ui/checkbox";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";
import { SafetyNote } from "@/tools/chemistry/_kit/safety-note";

import { PipeFields, wallError } from "../_kit/pipe-fields";
import { GRADES } from "../_kit/pipes";
import { useUnits } from "../_kit/use-units";
import { AIR_LIMIT, checkAir, checkHold, LIMIT, planTest } from "./logic";

const MODES = [
  { value: "hold", label: "Leak or temperature" },
  { value: "air", label: "Air in the line" },
  { value: "plan", label: "Plan the test" },
] as const;

type Mode = (typeof MODES)[number]["value"];

/** Writes a factor in millionths, as the specification does. */
const millionths = (value: number): string => formatNumber(value * 1e6, 2);

/** Hydrotest calculator: temperature correction of a pressure hold, air check, and test pressures by height. */
const HydrotestCalculator = () => {
  const [mode, setMode] = useState<Mode>("hold");
  const [grade, setGrade] = useState("X65");
  const [isWelded, setWelded] = useState(true);
  const units = useUnits({
    diameter: ["610", "size"],
    wall: ["9.5", "size"],
    length: ["24", "distance"],
    startBar: ["123", "pressure"],
    endBar: ["121.6", "pressure"],
    startTemperature: ["26.4", "temperature"],
    endTemperature: ["26", "temperature"],
    drop: ["0.5", "pressure"],
    drained: ["240", "small"],
    design: ["90", "pressure"],
    multiple: ["1.25"],
    lowest: ["210", "height"],
    highest: ["265", "height"],
    gaugeAt: ["232", "height"],
  });
  const { figure, show } = units;
  const diameter = figure("diameter", { exclusiveMin: true, max: 3000 });
  const wall = figure("wall", { exclusiveMin: true, max: 200 });
  const length = figure("length", { exclusiveMin: true, max: 500 });
  const startBar = figure("startBar", { exclusiveMin: true, max: 900 });
  const endBar = figure("endBar", { max: 900 });
  // Water at rest may not freeze, and the equation begins at 0 °C.
  const water = { min: 0.5, max: 80 };
  const startTemperature = figure("startTemperature", water);
  const endTemperature = figure("endTemperature", water);
  const drop = figure("drop", { exclusiveMin: true, max: 20 });
  const drained = figure("drained", { exclusiveMin: true });
  const design = figure("design", { exclusiveMin: true, max: 600 });
  const multiple = figure("multiple", { min: 1, max: 2 });
  const height = { min: -500, max: 9000 };
  const lowest = figure("lowest", height);
  const highest = figure("highest", height);
  const gaugeAt = figure("gaugeAt", height);

  const steel = GRADES.find(({ value }) => value === grade)!;
  const pipe = diameter.number &&
    wall.number &&
    !wallError(diameter.number, wall.number) && {
      diameter: diameter.number,
      wall: wall.number,
    };
  const hold =
    mode === "hold" &&
    pipe &&
    length.number &&
    startBar.number &&
    endBar.number !== undefined &&
    startTemperature.number !== undefined &&
    endTemperature.number !== undefined &&
    checkHold(pipe, {
      startBar: startBar.number,
      endBar: endBar.number,
      startCelsius: startTemperature.number,
      endCelsius: endTemperature.number,
      length: length.number,
    });
  const air =
    mode === "air" &&
    pipe &&
    length.number &&
    startBar.number &&
    endTemperature.number !== undefined &&
    drop.number &&
    drained.number &&
    checkAir(pipe, {
      length: length.number,
      gauge: startBar.number,
      celsius: endTemperature.number,
      drop: drop.number,
      drained: drained.number,
      isWelded,
    });
  const isOrdered =
    lowest.number !== undefined &&
    highest.number !== undefined &&
    gaugeAt.number !== undefined &&
    lowest.number <= gaugeAt.number &&
    gaugeAt.number <= highest.number;
  const plan =
    mode === "plan" &&
    pipe &&
    length.number &&
    design.number &&
    multiple.number &&
    endTemperature.number !== undefined &&
    isOrdered &&
    planTest(pipe, {
      design: design.number,
      multiple: multiple.number,
      strength: steel.yield,
      length: length.number,
      lowest: lowest.number!,
      highest: highest.number!,
      gaugeAt: gaugeAt.number!,
      celsius: endTemperature.number,
    });
  /** Writes a pressure change with its sign. */
  const change = (bar: number): string =>
    `${bar > 0.0005 ? "+" : ""}${show(bar, "pressure")}`;
  const radius = pipe ? pipe.diameter / 2 - pipe.wall : 0;

  return (
    <CalculatorLayout
      inputs={
        <>
          <div className="flex flex-wrap gap-3">
            <SegmentedControl
              label="What to check"
              options={MODES}
              value={mode}
              onChange={setMode}
              className="flex-wrap"
            />
            {units.picker}
          </div>
          <PipeFields
            diameter={diameter}
            wall={wall}
            onSize={(value) => units.put("diameter", value)}
          />
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField label="Length under test" {...length.props} />
            {mode === "hold" && (
              <>
                <span className="hidden sm:block" />
                <NumberField
                  label="Pressure at the start"
                  {...startBar.props}
                />
                <NumberField label="Pressure at the end" {...endBar.props} />
                <NumberField
                  label="Water temperature at the start"
                  hint="Average of all points along the section"
                  {...startTemperature.props}
                />
                <NumberField
                  label="Water temperature at the end"
                  {...endTemperature.props}
                />
              </>
            )}
            {mode === "air" && (
              <>
                <NumberField label="Pressure in the line" {...startBar.props} />
                <NumberField
                  label="Water temperature"
                  {...endTemperature.props}
                />
                <NumberField
                  label="Pressure let down by"
                  hint="Use the second of two equal steps"
                  {...drop.props}
                />
                <NumberField label="Water drained" {...drained.props} />
              </>
            )}
            {mode === "plan" && (
              <>
                <NumberField label="Design pressure" {...design.props} />
                <NumberField
                  label="Test pressure ÷ design pressure"
                  hint="India: 1.25 for oil, fuel and gas class 1 and 2; 1.5 for gas class 3 and 4"
                  {...multiple.props}
                />
                <SelectField
                  label="Steel grade (API 5L)"
                  value={grade}
                  onChange={setGrade}
                  options={GRADES}
                />
                <NumberField
                  label="Height of the highest point"
                  allowNegative
                  {...highest.props}
                />
                <NumberField
                  label="Height of the lowest point"
                  allowNegative
                  {...lowest.props}
                />
                <NumberField
                  label="Height of the gauge"
                  allowNegative
                  {...gaugeAt.props}
                />
                <NumberField
                  label="Water temperature"
                  {...endTemperature.props}
                />
              </>
            )}
          </div>
          <FigureActions onClear={units.clear}>
            {mode === "air" && (
              <Checkbox
                label="Pipe with a welded seam (factor 1.02)"
                checked={isWelded}
                onChange={(event) => setWelded(event.target.checked)}
              />
            )}
          </FigureActions>
        </>
      }
      results={
        <>
          {hold && (
            <>
              <ResultHero
                label="Change that temperature doesn't explain"
                value={change(hold.unexplained)}
                tone={hold.isWithin ? "good" : "bad"}
                note={
                  hold.isWithin
                    ? `Within the limit of ${show(LIMIT, "pressure")}`
                    : hold.unexplained < 0
                      ? `More than ${show(LIMIT, "pressure")}. Water may be escaping, or a reading is wrong.`
                      : `More than ${show(LIMIT, "pressure")}. Pressure rose without a reason, so check the readings.`
                }
              />
              <ResultRows
                rows={[
                  {
                    label: "Measured change",
                    value: change(hold.measured),
                  },
                  {
                    label: "Explained by temperature",
                    value: change(hold.explained),
                  },
                  {
                    label: `For each ${units.symbol("difference")}`,
                    value: change(
                      hold.rate * (units.system === "us" ? 1 / 1.8 : 1),
                    ),
                  },
                  ...(hold.litres > 0.5
                    ? [
                        {
                          label: "Water lost, if it is a leak",
                          value: show(hold.litres, "small", 0),
                        },
                      ]
                    : []),
                ]}
              />
              {Math.abs(hold.rate) * 0.1 > LIMIT / 2 && (
                <CheckList
                  checks={[
                    {
                      level: "advice",
                      text: `An error of 0.1 °C in the average water temperature moves this result by ${show(Math.abs(hold.rate) * 0.1, "pressure")}. Use calibrated thermometers at several points.`,
                    },
                  ]}
                />
              )}
            </>
          )}
          {air && (
            <>
              <ResultHero
                label="Drained water ÷ theory"
                value={formatNumber(air.ratio, 3)}
                tone={
                  air.ratio > AIR_LIMIT || air.ratio < 2 - AIR_LIMIT
                    ? "bad"
                    : "good"
                }
                note={
                  air.ratio > AIR_LIMIT
                    ? "More than 1.06, so there is too much air in the line. Run pigs again."
                    : air.ratio < 2 - AIR_LIMIT
                      ? "Less than theory allows. Check the readings and the length."
                      : "Within 6%, so there is hardly any air in the line."
                }
              />
              <ResultRows
                rows={[
                  {
                    label: "Water by theory",
                    value: show(air.theory, "small", 1),
                  },
                  {
                    label: "Water in the section",
                    value: show(air.space, "volume", 0),
                  },
                ]}
              />
            </>
          )}
          {plan && (
            <>
              <ResultHero
                label="Pressure on the gauge"
                value={show(plan.gauge, "pressure", 1)}
                tone={plan.isPossible ? "default" : "bad"}
                note={
                  plan.isPossible
                    ? "Gives the least test pressure at the highest point"
                    : "The lowest point would go above 95% of yield. Split the section."
                }
              />
              <ResultRows
                rows={[
                  {
                    label: "At the highest point",
                    value: show(plan.least, "pressure", 1),
                  },
                  {
                    label: "At the lowest point",
                    value: `${show(plan.bottom, "pressure", 1)}, ${formatNumber(plan.percent, 1)}% of yield`,
                  },
                  {
                    label: "Most that is allowed, 95% of yield",
                    value: show(plan.cap, "pressure", 1),
                  },
                  {
                    label: "Water to fill the section",
                    value: show(plan.fill, "volume", 0),
                  },
                  {
                    label: "Extra water to reach the pressure",
                    value: show(plan.squeeze, "volume", 1),
                  },
                ]}
              />
            </>
          )}
          {!hold && !air && !plan && (
            <ResultEmpty>
              {mode === "plan" &&
              !isOrdered &&
              lowest.number !== undefined &&
              highest.number !== undefined &&
              gaugeAt.number !== undefined
                ? "The gauge must lie between the lowest and the highest point"
                : "Enter the pipe and the readings"}
            </ResultEmpty>
          )}
          <SafetyNote>
            For checking, not for approval. The test specification of the
            contract and the engineer in charge decide. Keep people away from a
            pipe under test.
          </SafetyNote>
        </>
      }
      working={
        hold && pipe ? (
          <Working
            steps={[
              {
                label: "B: water swells more than steel, in millionths per °C",
                sum: `halfway between start and end, at ${formatNumber((startBar.number! + endBar.number!) / 2, 1)} bar and ${formatNumber((startTemperature.number! + endTemperature.number!) / 2, 2)} °C`,
                result: millionths(hold.b),
              },
              {
                label: "A: compressibility of water, in millionths per bar",
                sum: "at the same point",
                result: millionths(hold.a),
              },
              {
                label: "Pressure change for each °C = B ÷ (0.884 × ri ÷ t + A)",
                sum: `${millionths(hold.b)} ÷ (0.884 × ${formatNumber(radius, 1)} ÷ ${formatNumber(pipe.wall, 2)} + ${millionths(hold.a)})`,
                result: `${formatNumber(hold.rate, 3)} bar`,
              },
              {
                label: "Explained by temperature",
                sum: `${formatNumber(hold.rate, 3)} × ${formatNumber(hold.degrees, 2)} °C`,
                result: `${formatNumber(hold.explained, 2)} bar`,
              },
              {
                label: "Not explained",
                sum: `${formatNumber(hold.measured, 2)} − (${formatNumber(hold.explained, 2)})`,
                result: `${formatNumber(hold.unexplained, 2)} bar`,
              },
            ]}
          />
        ) : (
          air &&
          pipe && (
            <Working
              steps={[
                {
                  label:
                    "Water by theory = (0.884 × ri ÷ t + A) × volume × ΔP × K",
                  sum: `(0.884 × ${formatNumber(radius, 1)} ÷ ${formatNumber(pipe.wall, 2)} + ${millionths(air.a)}) × 10⁻⁶ × ${formatNumber(air.space, 0)} m³ × ${formatNumber(drop.number!, 3)} × ${air.factor}`,
                  result: `${formatNumber(air.theory, 1)} litres`,
                },
                {
                  label: "Ratio",
                  sum: `${formatNumber(drained.number!, 1)} ÷ ${formatNumber(air.theory, 1)}`,
                  result: formatNumber(air.ratio, 3),
                },
              ]}
            />
          )
        )
      }
    />
  );
};

export default HydrotestCalculator;
