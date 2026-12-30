"use client";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { NumberField } from "@/components/ui/number-field";
import { formatNumber } from "@/lib/money";

import { useUnits } from "../_kit/use-units";
import { triplexOutput, wellProblem, wellVolumes, type Well } from "./logic";

/** Writes minutes as hours and minutes. */
const writeMinutes = (minutes: number): string => {
  const all = Math.round(minutes);
  return all < 60
    ? `${formatNumber(minutes, 1)} min`
    : `${Math.floor(all / 60)} h ${all % 60} min`;
};

/** Volumes of hole, annulus and string, with pump strokes and the time for bottoms up. */
const AnnularVolumeCalculator = () => {
  const units = useUnits({
    depth: ["2800", "height"],
    hole: ["8.5"],
    washout: ["5"],
    shoe: ["1500", "height"],
    casing: ["8.681"],
    pipeOutside: ["5"],
    pipeInside: ["4.276"],
    collarLength: ["150", "height"],
    collarOutside: ["6.5"],
    collarInside: ["2.8125"],
    liner: ["6"],
    stroke: ["12"],
    efficiency: ["95"],
    speed: ["110"],
  });
  const { figure, show, bare, symbol } = units;
  const inches = { exclusiveMin: true, max: 60 };
  const depth = figure("depth", { exclusiveMin: true, max: 15_000 });
  const hole = figure("hole", inches);
  const washout = figure("washout", { max: 300 });
  const shoe = figure("shoe", { max: 15_000 });
  const casing = figure("casing", inches);
  const pipeOutside = figure("pipeOutside", inches);
  const pipeInside = figure("pipeInside", inches);
  const collarLength = figure("collarLength", { max: 15_000 });
  const collarOutside = figure("collarOutside", inches);
  const collarInside = figure("collarInside", inches);
  const liner = figure("liner", { exclusiveMin: true, max: 20 });
  const stroke = figure("stroke", { exclusiveMin: true, max: 40 });
  const efficiency = figure("efficiency", { exclusiveMin: true, max: 100 });
  const speed = figure("speed", { exclusiveMin: true, max: 1000 });

  const hasCasing = Boolean(shoe.number);
  const hasCollars = Boolean(collarLength.number);
  const hasError = [shoe, washout, collarLength].some(
    ({ props }) => props.error,
  );
  const well: Well | undefined =
    !hasError &&
    depth.number &&
    hole.number &&
    pipeOutside.number &&
    pipeInside.number &&
    (!hasCasing || casing.number) &&
    (!hasCollars || (collarOutside.number && collarInside.number))
      ? {
          depth: depth.number,
          hole: hole.number,
          washout: washout.number ?? 0,
          shoe: shoe.number ?? 0,
          casing: casing.number ?? 0,
          pipeOutside: pipeOutside.number,
          pipeInside: pipeInside.number,
          collarLength: collarLength.number ?? 0,
          collarOutside: collarOutside.number ?? 0,
          collarInside: collarInside.number ?? 0,
        }
      : undefined;
  const problem = well && wellProblem(well);
  const volumes = well && !problem && wellVolumes(well);
  const output =
    liner.number &&
    stroke.number &&
    efficiency.number &&
    triplexOutput(liner.number, stroke.number, efficiency.number);
  /** m³ in a minute. */
  const flow = output && speed.number ? output * speed.number : undefined;
  /** Writes a volume as pump strokes and time. */
  const pumped = (volume: number) =>
    output
      ? `${formatNumber(volume / output, 0)} strokes${flow ? `, ${writeMinutes(volume / flow)}` : ""}`
      : "–";

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <div className="space-y-2">
              {units.picker}
              <p className="text-xs text-muted">
                Diameters, liner and stroke are always in inches. Write 12¼ as
                12.25.
              </p>
            </div>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Depth of the hole"
                hint="Measured along the hole"
                {...depth.props}
              />
              <NumberField
                label="Depth of the last casing shoe"
                hint="0 if there is no casing"
                {...shoe.props}
              />
              <NumberField
                label="Diameter of the open hole"
                suffix="in"
                {...hole.props}
              />
              <NumberField
                label="Bore of the casing"
                suffix="in"
                hint="9⅝ in, 47 lb/ft: 8.681"
                {...casing.props}
              />
              <NumberField
                label="Extra volume by wash-out"
                suffix="%"
                hint="Only in the open hole"
                {...washout.props}
              />
            </div>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Drill pipe, outside"
                suffix="in"
                {...pipeOutside.props}
              />
              <NumberField
                label="Drill pipe, bore"
                suffix="in"
                {...pipeInside.props}
              />
              <NumberField
                label="Collars, outside"
                suffix="in"
                {...collarOutside.props}
              />
              <NumberField
                label="Collars, bore"
                suffix="in"
                {...collarInside.props}
              />
              <NumberField
                label="Length of the collars"
                hint="0 if there are none"
                {...collarLength.props}
              />
            </div>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Triplex pump, liner"
                suffix="in"
                {...liner.props}
              />
              <NumberField
                label="Triplex pump, stroke"
                suffix="in"
                {...stroke.props}
              />
              <NumberField
                label="Pump efficiency"
                suffix="%"
                {...efficiency.props}
              />
              <NumberField
                label="Strokes in a minute, all pumps"
                {...speed.props}
              />
            </div>
            <FigureActions onClear={units.clear} />
          </>
        }
        results={
          volumes ? (
            <>
              <ResultHero
                label="Bottoms up"
                value={
                  flow
                    ? writeMinutes(volumes.annulus / flow)
                    : show(volumes.annulus, "volume", 1)
                }
                note={
                  output
                    ? `${formatNumber(volumes.annulus / output, 0)} strokes from the bit to the surface`
                    : "Enter the pump to see strokes and time"
                }
              />
              <ResultRows
                rows={[
                  {
                    label: "Annulus",
                    value: show(volumes.annulus, "volume", 1),
                    strong: true,
                  },
                  {
                    label: "Inside the string",
                    value: show(volumes.string, "volume", 1),
                  },
                  {
                    label: "Surface to bit",
                    value: pumped(volumes.string),
                  },
                  {
                    label: "Full circulation",
                    value: pumped(volumes.string + volumes.annulus),
                  },
                  {
                    label: "Steel of the string",
                    value: show(volumes.steel, "volume", 1),
                  },
                  {
                    label: "Hole without the string",
                    value: show(
                      volumes.annulus + volumes.string + volumes.steel,
                      "volume",
                      1,
                    ),
                  },
                  ...(output
                    ? [
                        {
                          label: "Pump output for a stroke",
                          value:
                            units.system === "us"
                              ? show(output, "volume", 4)
                              : `${formatNumber(output * 1000, 2)} litres`,
                        },
                      ]
                    : []),
                  ...(flow
                    ? [
                        {
                          label: "Flow",
                          value: show(flow * 1000, "pump", 0),
                        },
                      ]
                    : []),
                ]}
              />
              <p className="text-xs leading-relaxed text-muted">
                Tool joints, surface lines and cuttings that slip are not
                counted, so the real lag is somewhat different. Check it with a
                tracer.
              </p>
            </>
          ) : (
            <ResultEmpty>
              {problem ?? "Enter the hole and the string"}
            </ResultEmpty>
          )
        }
      />
      {volumes && (
        <FigureTable
          caption="Section by section"
          head={[
            "Section",
            `From, ${symbol("height")}`,
            `To, ${symbol("height")}`,
            `Volume, ${symbol("volume")}`,
            units.system === "us" ? "bbl/ft" : "Litres per m",
            `Mud speed, ${symbol("climb")}`,
          ]}
          rows={volumes.sections.map(({ name, from, to, volume, perMetre }) => [
            name,
            bare(from, "height", 0),
            bare(to, "height", 0),
            bare(volume, "volume", 1),
            units.system === "us"
              ? formatNumber((perMetre / 0.158987294928) * 0.3048, 4)
              : formatNumber(perMetre * 1000, 2),
            flow ? bare(flow / perMetre, "climb", 1) : "–",
          ])}
          note="Mud speed is the average upward speed in the annulus. Cuttings are carried worst where it is lowest."
        />
      )}
    </div>
  );
};

export default AnnularVolumeCalculator;
