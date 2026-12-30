"use client";

import { useId, useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { formatNumber } from "@/lib/money";

import { PipeFields, wallError } from "../_kit/pipe-fields";
import { fromBase, toBase } from "../_kit/units";
import { useUnits } from "../_kit/use-units";
import { writeHours } from "../pipeline-volume-calculator/logic";
import {
  convertPoints,
  readPoints,
  readTime,
  trackPig,
  travelMinutes,
  writeTime,
} from "./logic";

const FLUIDS = [
  { value: "liquid", label: "Oil, fuel or water" },
  { value: "gas", label: "Natural gas" },
] as const;

/** Made-up points. */
const EXAMPLE = `0.000
18.500, 11:15
41.200
67.900
85.000`;

/** Pig tracking calculator: when a pig passes each point, corrected by the times that were seen. */
const PigTrackingCalculator = () => {
  const id = useId();
  const [fluid, setFluid] = useState<"liquid" | "gas">("liquid");
  const [launchText, setLaunch] = useState("06:00");
  const [text, setText] = useState(EXAMPLE);
  const units = useUnits(
    {
      diameter: ["457", "size"],
      wall: ["7.1", "size"],
      flow: ["550", "flow"],
      gasFlow: ["0.92", "gasFlow"],
      from: ["65", "pressure"],
      to: ["50", "pressure"],
      temperature: ["30", "temperature"],
      gravity: ["0.6"],
      slip: ["2"],
      early: ["30"],
    },
    (before, after) =>
      setText((current) => convertPoints(current, before, after)),
  );
  const { figure, show } = units;
  const diameter = figure("diameter", { exclusiveMin: true, max: 3000 });
  const wall = figure("wall", { exclusiveMin: true, max: 200 });
  const flow = figure("flow", { exclusiveMin: true });
  const gasFlow = figure("gasFlow", { exclusiveMin: true });
  const from = figure("from", { max: 250 });
  const to = figure("to", { max: 250 });
  const temperature = figure("temperature", { min: -20, max: 100 });
  const gravity = figure("gravity", { min: 0.55, max: 1 });
  const slip = figure("slip", { max: 90 });
  const early = figure("early", { max: 1440 });

  const launch = readTime(launchText);
  const { points, errors } = readPoints(
    text,
    launch ?? 0,
    toBase(1, "distance", units.system),
  );
  const isMiles = units.system === "us";
  const isFalling =
    from.number !== undefined &&
    to.number !== undefined &&
    from.number >= to.number;
  const pipe = diameter.number &&
    wall.number &&
    !wallError(diameter.number, wall.number) && {
      diameter: diameter.number,
      wall: wall.number,
      slip: (slip.number ?? 0) / 100,
    };
  const length =
    points.length > 1 ? Math.abs(points.at(-1)!.km - points[0].km) : 0;
  /** Puts the figures of the chosen fluid together. */
  const planRun = () => {
    if (!pipe || !length) return undefined;
    if (fluid === "liquid")
      return flow.number
        ? travelMinutes({ ...pipe, fluid, flow: flow.number }, length)
        : undefined;
    return gasFlow.number &&
      isFalling &&
      temperature.number !== undefined &&
      gravity.number
      ? travelMinutes(
          {
            ...pipe,
            fluid,
            flow: gasFlow.number * 1e6,
            from: from.number!,
            to: to.number!,
            celsius: temperature.number,
            gravity: gravity.number,
          },
          length,
        )
      : undefined;
  };
  const minutes = planRun();
  const run =
    minutes && launch !== undefined && !errors.length
      ? trackPig(points, launch, minutes)
      : undefined;
  const last = run?.passings.at(-1);
  const speeds = run?.passings.slice(1).map(({ speed }) => speed) ?? [];
  const lead = early.number ?? 0;
  const rows =
    run?.passings.map((passing, index) => [
      String(index + 1),
      fromBase(passing.km, "distance", units.system).toFixed(3),
      writeTime(passing.time),
      passing.isActual ? "seen" : writeTime(passing.time - lead),
      index ? units.bare(passing.speed, "speed") : "",
    ]) ?? [];
  const head = [
    "Point",
    isMiles ? "Milepost" : "Chainage",
    "Pig passes",
    "Be there by",
    `Speed, ${units.symbol("speed")}`,
  ];
  const late = run ? Math.round((run.pace - 1) * 100) : 0;
  const checks: Check[] =
    run && Math.abs(late) >= 10
      ? [
          {
            level: "advice",
            text: `The pig needed ${formatNumber(Math.abs(late))}% ${late > 0 ? "more" : "less"} time than the flow suggests. Check the flow and the pipe size${late > 0 ? ", and whether product passes by a worn pig" : ""}.`,
          },
        ]
      : [];
  const listError = errors.length
    ? `${errors[0].line ? `Line ${errors[0].line}: ` : ""}${errors[0].message}.`
    : undefined;

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <div className="flex flex-wrap gap-3">
              <SegmentedControl
                label="What drives the pig"
                options={FLUIDS}
                value={fluid}
                onChange={setFluid}
              />
              {units.picker}
            </div>
            <Field
              id={id}
              label="Points along the run, from the launcher"
              hint={`${isMiles ? "Milepost" : "Chainage in km"}, one on each line. When the pig has passed, add the time: 18.500, 11:15. No names are needed.`}
              error={listError}
            >
              <Textarea
                id={id}
                value={text}
                onChange={(event) => setText(event.target.value)}
                rows={5}
                spellCheck={false}
                aria-invalid={Boolean(listError)}
                aria-describedby={`${id}-message`}
                className="min-h-0 font-mono text-[13px]"
              />
            </Field>
            <PipeFields
              diameter={diameter}
              wall={wall}
              onSize={(value) => units.put("diameter", value)}
            />
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <TextField
                label="Launch time"
                value={launchText}
                onChange={setLaunch}
                placeholder="06:00"
                hint="24-hour clock"
                error={
                  launchText && launch === undefined
                    ? "Write it as 06:00 or 18:30"
                    : undefined
                }
              />
              {fluid === "liquid" ? (
                <NumberField label="Flow" {...flow.props} />
              ) : (
                <>
                  <NumberField
                    label="Flow at standard conditions"
                    {...gasFlow.props}
                  />
                  <NumberField
                    label="Pressure at the launcher"
                    {...from.props}
                  />
                  <NumberField
                    label="Pressure at the last point"
                    {...to.props}
                    error={
                      to.props.error ??
                      (from.number !== undefined &&
                      to.number !== undefined &&
                      !isFalling
                        ? "Must not be above the first pressure"
                        : undefined)
                    }
                  />
                  <NumberField
                    label="Gas temperature"
                    allowNegative
                    {...temperature.props}
                  />
                  <NumberField
                    label="Gas gravity (air = 1)"
                    {...gravity.props}
                  />
                </>
              )}
              <NumberField
                label="Flow that slips past the pig"
                suffix="%"
                hint="0 for a tight pig. Pigs with a bypass have more."
                {...slip.props}
              />
              <NumberField
                label="Be there early by"
                suffix="min"
                {...early.props}
              />
            </div>
            <FigureActions
              onClear={() => {
                units.clear();
                setText("");
                setLaunch("");
              }}
            />
          </>
        }
        results={
          run && last ? (
            <>
              <ResultHero
                label="Pig reaches the last point"
                value={writeTime(last.time)}
                note={`${writeHours((last.time - launch!) / 60)} after launch, over ${show(last.distance, "distance", 1)}`}
              />
              <ResultRows
                rows={[
                  {
                    label: "Speed",
                    value:
                      Math.max(...speeds) - Math.min(...speeds) > 0.005
                        ? `${units.bare(Math.min(...speeds), "speed")} to ${show(Math.max(...speeds), "speed")}`
                        : show(speeds[0], "speed"),
                  },
                ]}
              />
              <CheckList checks={checks} />
              <CopyButton
                label="Copy the timetable"
                value={[head, ...rows].map((row) => row.join("\t")).join("\n")}
              />
            </>
          ) : (
            <ResultEmpty>
              {points.length < 2
                ? "Enter the launcher and at least one more point"
                : "Enter the pipe, the flow and the launch time"}
            </ResultEmpty>
          )
        }
      />
      {run && (
        <FigureTable
          caption="Timetable"
          head={head}
          rows={rows}
          note="Speed is from the point before. Times are estimates: listen at the point and note when the pig really passes."
        />
      )}
    </div>
  );
};

export default PigTrackingCalculator;
