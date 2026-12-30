"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
  type ResultRow,
} from "@/components/tool/calculator";
import { FigureActions } from "@/components/tool/figures";
import { Working, type WorkingStep } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber } from "@/lib/money";
import { SafetyNote } from "@/tools/chemistry/_kit/safety-note";

import { useUnits } from "../_kit/use-units";
import {
  BAR_PER_METRE,
  bariteFor,
  circulatingDensity,
  columnPressure,
  mudFor,
} from "./logic";

const MODES = [
  { value: "pressure", label: "Pressure at depth" },
  { value: "mud", label: "Mud weight" },
  { value: "ecd", label: "While pumping (ECD)" },
] as const;

/** Hydrostatic pressure of a mud column, the mud weight for a pressure, and the density while circulating. */
const HydrostaticPressureCalculator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("pressure");
  const units = useUnits({
    mud: ["1.25", "mud"],
    depth: ["2800", "height"],
    drop: ["", "height"],
    formation: ["345", "pressure"],
    margin: ["15", "pressure"],
    volume: ["120", "volume"],
    loss: ["14", "pressure"],
  });
  const { figure, show } = units;
  const mud = figure("mud", { exclusiveMin: true, max: 3 });
  const depth = figure("depth", { exclusiveMin: true, max: 15_000 });
  const drop = figure("drop", { max: 15_000 });
  const formation = figure("formation", { exclusiveMin: true, max: 3000 });
  const margin = figure("margin", { max: 500 });
  const volume = figure("volume", { max: 100_000 });
  const loss = figure("loss", { max: 500 });

  const isTooLow =
    drop.number !== undefined &&
    depth.number !== undefined &&
    drop.number > depth.number;
  const isUs = units.system === "us";
  /** Writes a mud weight with the decimals that rigs use. */
  const weigh = (value: number) => show(value, "mud", isUs ? 2 : 3);
  const column =
    mud.number && depth.number && columnPressure(mud.number, depth.number);
  const needed =
    formation.number &&
    depth.number &&
    mudFor(formation.number + (margin.number ?? 0), depth.number);
  const barite =
    needed &&
    mud.number &&
    volume.number &&
    bariteFor(volume.number, mud.number, needed);
  const felt =
    mud.number &&
    depth.number &&
    loss.number !== undefined &&
    circulatingDensity(mud.number, loss.number, depth.number);

  /** Collects the answer, its rows and its steps for the chosen question. */
  const answer = ():
    | { label: string; value: string; rows: ResultRow[]; steps: WorkingStep[] }
    | undefined => {
    if (mode === "pressure" && column)
      return {
        label: "Pressure of the mud column",
        value: show(column, "pressure", isUs ? 0 : 1),
        rows: [
          {
            label: "Gradient",
            value: show(mud.number! * BAR_PER_METRE, "gradient", 4),
          },
          ...(drop.number && !isTooLow
            ? [
                {
                  label: "Lost when the level falls",
                  value: show(
                    columnPressure(mud.number!, drop.number),
                    "pressure",
                    1,
                  ),
                },
                {
                  label: "Left at depth",
                  value: show(
                    columnPressure(mud.number!, depth.number! - drop.number),
                    "pressure",
                    1,
                  ),
                  strong: true,
                },
              ]
            : []),
        ],
        steps: [
          {
            label: "Pressure in bar = 0.0981 × g/cc × m",
            sum: `0.0980665 × ${formatNumber(mud.number!, 4)} × ${formatNumber(depth.number!, 1)}`,
            result: `${formatNumber(column, 1)} bar`,
          },
        ],
      };
    if (mode === "mud" && needed)
      return {
        label: "Mud weight that holds this pressure",
        value: weigh(needed),
        rows: [
          {
            label: "Pressure at depth",
            value: show(
              formation.number! + (margin.number ?? 0),
              "pressure",
              1,
            ),
          },
          {
            label: "Without the margin",
            value: weigh(mudFor(formation.number!, depth.number!)),
          },
          ...(barite
            ? [
                {
                  label: "Barite to add",
                  value: show(barite.tonnes, "mass", 1),
                },
                {
                  label: "The mud grows by",
                  value: show(barite.added, "volume", 1),
                },
              ]
            : []),
        ],
        steps: [
          {
            label: "Mud weight = pressure ÷ (0.0981 × depth)",
            sum: `(${formatNumber(formation.number!, 1)} + ${formatNumber(margin.number ?? 0, 1)}) ÷ (0.0980665 × ${formatNumber(depth.number!, 1)})`,
            result: `${formatNumber(needed, 3)} g/cc`,
          },
          ...(barite
            ? [
                {
                  label: "Barite = volume × 4.2 × rise ÷ (4.2 − new weight)",
                  sum: `${formatNumber(volume.number!, 1)} × 4.2 × ${formatNumber(needed - mud.number!, 3)} ÷ ${formatNumber(4.2 - needed, 3)}`,
                  result: `${formatNumber(barite.tonnes, 1)} t`,
                },
              ]
            : []),
        ],
      };
    if (mode === "ecd" && felt)
      return {
        label: "Equivalent circulating density",
        value: weigh(felt),
        rows: [
          {
            label: "More than the mud weight by",
            value: weigh(felt - mud.number!),
          },
          {
            label: "Pressure while pumping",
            value: show(columnPressure(felt, depth.number!), "pressure", 1),
          },
          {
            label: "Pressure with the pumps off",
            value: show(
              columnPressure(mud.number!, depth.number!),
              "pressure",
              1,
            ),
          },
        ],
        steps: [
          {
            label: "ECD = mud weight + loss ÷ (0.0981 × depth)",
            sum: `${formatNumber(mud.number!, 4)} + ${formatNumber(loss.number!, 2)} ÷ (0.0980665 × ${formatNumber(depth.number!, 1)})`,
            result: `${formatNumber(felt, 4)} g/cc`,
          },
        ],
      };
    return undefined;
  };
  const shown = answer();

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
              className="flex-wrap"
            />
            {units.picker}
          </div>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <NumberField
              label="True vertical depth"
              hint="Not the measured depth of a deviated well"
              {...depth.props}
            />
            <NumberField
              label={
                mode === "mud" ? "Mud weight now (optional)" : "Mud weight"
              }
              {...mud.props}
            />
            {mode === "pressure" && (
              <NumberField
                label="Level falls by (optional)"
                hint="Measured vertically, as on losses or a dry trip"
                {...drop.props}
                error={
                  drop.props.error ??
                  (isTooLow ? "Must not be more than the depth" : undefined)
                }
              />
            )}
            {mode === "mud" && (
              <>
                <NumberField
                  label="Pressure of the formation"
                  {...formation.props}
                />
                <NumberField
                  label="Margin above it"
                  hint="From the mud programme"
                  {...margin.props}
                />
                <NumberField
                  label="Mud to weight up (optional)"
                  hint="Hole and tanks together"
                  {...volume.props}
                />
              </>
            )}
            {mode === "ecd" && (
              <NumberField
                label="Pressure lost in the annulus"
                hint="From the hydraulics program"
                {...loss.props}
              />
            )}
          </div>
          <FigureActions onClear={units.clear} />
        </>
      }
      results={
        <>
          {shown ? (
            <>
              <ResultHero label={shown.label} value={shown.value} />
              <ResultRows rows={shown.rows} />
            </>
          ) : (
            <ResultEmpty>Enter the depth and the figures</ResultEmpty>
          )}
          <SafetyNote>
            For planning and learning. It is not a kill sheet. For well control,
            follow the approved sheet and the person in charge of the well.
          </SafetyNote>
        </>
      }
      working={shown && <Working steps={shown.steps} />}
    />
  );
};

export default HydrostaticPressureCalculator;
