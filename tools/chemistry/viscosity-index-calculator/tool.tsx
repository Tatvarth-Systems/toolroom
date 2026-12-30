"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber } from "@/lib/money";

import { formatFigures } from "../_kit/amounts";
import { kinematic, LEAST, viscosityIndex } from "./logic";

type Mode = "index" | "times" | "tube";

const MODES = [
  { value: "index", label: "Index from viscosities" },
  { value: "times", label: "Index from flow times" },
  { value: "tube", label: "One flow time" },
] as const;

/** Below this many seconds most tubes need a correction for the energy of the flow (IS 1448 Part 25). */
const SHORT = 200;

const ViscosityIndexCalculator = () => {
  const [mode, setMode] = useState<Mode>("index");
  const { figure, clear } = useFigures({
    at40: "46.2",
    at100: "6.85",
    constant40: "0.1023",
    seconds40: "451.6",
    constant100: "0.01512",
    seconds100: "453.1",
    constant: "0.1023",
    seconds: "451.6",
    density: "",
  });

  const positive = { exclusiveMin: true };
  const typed40 = figure("at40", positive);
  const typed100 = figure("at100", positive);
  const constant40 = figure("constant40", positive);
  const seconds40 = figure("seconds40", positive);
  const constant100 = figure("constant100", positive);
  const seconds100 = figure("seconds100", positive);
  const constant = figure("constant", positive);
  const seconds = figure("seconds", positive);
  const density = figure("density", { exclusiveMin: true, max: 3 });

  const isTimed = mode === "times";
  const at40 = isTimed
    ? constant40.number &&
      seconds40.number &&
      kinematic(constant40.number, seconds40.number)
    : typed40.number;
  const at100 = isTimed
    ? constant100.number &&
      seconds100.number &&
      kinematic(constant100.number, seconds100.number)
    : typed100.number;
  const problem =
    !at40 || !at100
      ? undefined
      : at100 < LEAST
        ? "The method starts at 2 mm²/s at 100°C"
        : at40 <= at100
          ? "Oil is thicker at 40°C than at 100°C. Are the two swapped?"
          : undefined;
  const found =
    mode !== "tube" && at40 && at100 && !problem
      ? viscosityIndex(at40, at100)
      : undefined;
  const single =
    constant.number &&
    seconds.number &&
    kinematic(constant.number, seconds.number);
  const isShort =
    mode === "tube"
      ? Boolean(seconds.number && seconds.number < SHORT)
      : isTimed &&
        [seconds40, seconds100].some(
          ({ number }) => number !== undefined && number < SHORT,
        );
  const shortNote = isShort && (
    <p className="text-sm leading-relaxed text-muted">
      A flow time below {SHORT} seconds is too short for most tubes. Take a
      narrower one.
    </p>
  );

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What to work out"
            options={MODES}
            value={mode}
            onChange={setMode}
            className="flex-wrap"
          />
          {mode === "index" && (
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Viscosity at 40°C"
                {...typed40.props}
                suffix="mm²/s"
                hint="The same as cSt"
              />
              <NumberField
                label="Viscosity at 100°C"
                {...typed100.props}
                suffix="mm²/s"
              />
            </div>
          )}
          {isTimed && (
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Tube constant, 40°C"
                {...constant40.props}
                hint="mm²/s², from its certificate"
              />
              <NumberField
                label="Flow time at 40°C"
                {...seconds40.props}
                suffix="s"
              />
              <NumberField
                label="Tube constant, 100°C"
                {...constant100.props}
                hint="Usually a narrower tube"
              />
              <NumberField
                label="Flow time at 100°C"
                {...seconds100.props}
                suffix="s"
              />
            </div>
          )}
          {mode === "tube" && (
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Tube constant"
                {...constant.props}
                hint="mm²/s², from its certificate"
              />
              <NumberField label="Flow time" {...seconds.props} suffix="s" />
              <NumberField
                label="Density (optional)"
                {...density.props}
                suffix="g/mL"
                hint="At the same temperature. Gives mPa·s (cP)"
              />
            </div>
          )}
          <FigureActions onClear={clear} />
        </>
      }
      results={
        mode === "tube" ? (
          single ? (
            <>
              <ResultHero
                label="Kinematic viscosity"
                value={`${formatFigures(single, 4)} mm²/s`}
                note="The same number in cSt"
              />
              {density.number && (
                <ResultRows
                  rows={[
                    {
                      label: "Dynamic viscosity",
                      value: `${formatFigures(single * density.number, 4)} mPa·s (cP)`,
                    },
                  ]}
                />
              )}
              {shortNote}
            </>
          ) : (
            <ResultEmpty>Enter the tube constant and the flow time</ResultEmpty>
          )
        ) : found && at40 && at100 ? (
          <>
            <ResultHero
              label="Viscosity index"
              value={formatNumber(found.index)}
              note={`Procedure ${found.procedure}, rounded to a whole number`}
            />
            <ResultRows
              rows={[
                ...(isTimed
                  ? [
                      {
                        label: "Viscosity at 40°C",
                        value: `${formatFigures(at40, 4)} mm²/s`,
                      },
                      {
                        label: "Viscosity at 100°C",
                        value: `${formatFigures(at100, 4)} mm²/s`,
                      },
                    ]
                  : []),
                {
                  label: "Before rounding",
                  value: formatNumber(found.exact, 2),
                },
                {
                  label: "L, index 0 at 40°C",
                  value: `${formatFigures(found.l, 5)} mm²/s`,
                },
                {
                  label: "H, index 100 at 40°C",
                  value: `${formatFigures(found.h, 5)} mm²/s`,
                },
              ]}
            />
            {found.exact < 0 && (
              <p className="text-sm leading-relaxed text-muted">
                An index below 0 is possible, but rare. Check both viscosities.
              </p>
            )}
            {shortNote}
          </>
        ) : (
          <ResultEmpty>
            {problem ?? "Enter the viscosity at 40°C and at 100°C"}
          </ResultEmpty>
        )
      }
      working={
        mode === "tube"
          ? single && (
              <Working
                steps={[
                  {
                    label: "Kinematic viscosity",
                    sum: `${formatNumber(constant.number ?? 0, 7)} × ${formatNumber(seconds.number ?? 0, 2)} s`,
                    result: `${formatFigures(single, 5)} mm²/s`,
                  },
                  ...(density.number
                    ? [
                        {
                          label: "Dynamic viscosity",
                          sum: `${formatFigures(single, 5)} × ${formatNumber(density.number, 4)} g/mL`,
                          result: `${formatFigures(single * density.number, 4)} mPa·s`,
                        },
                      ]
                    : []),
                ]}
              />
            )
          : found &&
            at40 &&
            at100 && (
              <Working
                steps={[
                  ...(isTimed
                    ? [
                        {
                          label: "Viscosity at 40°C",
                          sum: `${formatNumber(constant40.number ?? 0, 7)} × ${formatNumber(seconds40.number ?? 0, 2)} s`,
                          result: `${formatFigures(at40, 5)} mm²/s`,
                        },
                        {
                          label: "Viscosity at 100°C",
                          sum: `${formatNumber(constant100.number ?? 0, 7)} × ${formatNumber(seconds100.number ?? 0, 2)} s`,
                          result: `${formatFigures(at100, 5)} mm²/s`,
                        },
                      ]
                    : []),
                  ...(found.n === undefined
                    ? [
                        {
                          label: "Procedure A, 100 × (L − U) ÷ (L − H)",
                          sum: `100 × (${formatFigures(found.l, 5)} − ${formatFigures(at40, 5)}) ÷ (${formatFigures(found.l, 5)} − ${formatFigures(found.h, 5)})`,
                          result: formatNumber(found.exact, 2),
                        },
                      ]
                    : [
                        {
                          label: "Procedure B, N",
                          sum: `(log ${formatFigures(found.h, 5)} − log ${formatFigures(at40, 5)}) ÷ log ${formatFigures(at100, 5)}`,
                          result: formatNumber(found.n, 5),
                        },
                        {
                          label: "Viscosity index",
                          sum: `(10^${formatNumber(found.n, 5)} − 1) ÷ 0.00715 + 100`,
                          result: formatNumber(found.exact, 2),
                        },
                      ]),
                ]}
              />
            )
      }
    />
  );
};

export default ViscosityIndexCalculator;
