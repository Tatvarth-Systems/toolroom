"use client";

import { useId, useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { formatNumber, readNumber } from "@/lib/money";
import { parseNumberList } from "@/tools/calculators/_kit/number-list";
import { DrawingOutput } from "@/tools/office/_kit/drawing-output";

import { formatFigures } from "../_kit/amounts";
import { drawCurve } from "./chart";
import {
  concentrationAt,
  errorAt,
  fitLine,
  limitsOf,
  MOST_POINTS,
  readPoints,
  type FitProblem,
  type Weighting,
} from "./logic";

const EXAMPLE = "0\t0.002\n2\t0.105\n4\t0.211\n6\t0.312\n8\t0.420\n10\t0.518";
const MOST_SAMPLES = 100;

const FITS = [
  { value: "none", label: "All standards count the same" },
  { value: "x", label: "Weighted 1/x" },
  { value: "x2", label: "Weighted 1/x²" },
] as const;

const ZEROS = [
  { value: "free", label: "Fitted (y = mx + c)" },
  { value: "zero", label: "Forced through zero (y = mx)" },
] as const;

const PROBLEMS: Record<FitProblem, string> = {
  few: "Enter at least three standards to draw a line",
  zero: "Weights need standards above zero. Leave out the blank or count all the same",
  same: "All standards have the same concentration",
  flat: "The signal doesn't change with the concentration",
};

const CalibrationCurveCalculator = () => {
  const id = useId();
  const [text, setText] = useState(EXAMPLE);
  const [signals, setSignals] = useState("0.256\n0.387");
  const [unit, setUnit] = useState("mg/L");
  const [signalName, setSignalName] = useState("Absorbance");
  const [weighting, setWeighting] = useState<Weighting>("none");
  const [zero, setZero] = useState<"free" | "zero">("free");
  const [dilution, setDilution] = useState("");

  const { points, wrong } = readPoints(text);
  const isLong = points.length > MOST_POINTS;
  const { line, problem } =
    wrong.length || isLong ? {} : fitLine(points, zero === "zero", weighting);
  const samples = parseNumberList(signals);
  const factor = readNumber(dilution, { min: 1 });
  const times = factor.value ?? 1;
  const suffix = unit.trim() && ` ${unit.trim()}`;
  const limits = line && limitsOf(line);
  const results = line
    ? samples.values.slice(0, MOST_SAMPLES).map((signal) => {
        const read = concentrationAt(line, signal);
        const error = errorAt(line, signal);
        return {
          signal,
          read,
          value: read * times,
          error: error === undefined ? undefined : error * times,
          note:
            read > line.range[1]
              ? "Above the range"
              : read < line.range[0]
                ? "Below the range"
                : "In range",
        };
      })
    : [];
  const isOutside = results.some(({ note }) => note !== "In range");
  const equation =
    line &&
    `y = ${formatFigures(line.slope, 5)}x${line.isThroughZero ? "" : ` ${line.intercept < 0 ? "−" : "+"} ${formatFigures(Math.abs(line.intercept), 4)}`}`;
  const listError = isLong
    ? `Up to ${MOST_POINTS} standards at a time`
    : wrong.length
      ? `Line ${wrong.slice(0, 5).join(", ")} needs two numbers: concentration and signal`
      : undefined;

  return (
    <CalculatorLayout
      inputs={
        <>
          <Field
            id={`${id}-points`}
            label="Standards: concentration and signal"
            error={listError}
            hint="One pair in each line. You can paste two columns from Excel."
          >
            <Textarea
              id={`${id}-points`}
              value={text}
              onChange={(event) => setText(event.target.value)}
              spellCheck={false}
              aria-invalid={Boolean(listError)}
              aria-describedby={`${id}-points-message`}
              className="font-mono text-sm"
            />
          </Field>
          <Field
            id={`${id}-signals`}
            label="Signals of your samples"
            error={
              samples.skipped.length
                ? `Not a number: ${samples.skipped.slice(0, 3).join(", ")}`
                : samples.values.length > MOST_SAMPLES
                  ? `Only the first ${MOST_SAMPLES} are shown`
                  : undefined
            }
            hint="One in each line, or separated by spaces"
          >
            <Textarea
              id={`${id}-signals`}
              value={signals}
              onChange={(event) => setSignals(event.target.value)}
              spellCheck={false}
              aria-describedby={`${id}-signals-message`}
              className="min-h-20 font-mono text-sm"
            />
          </Field>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <SelectField
              label="Line"
              value={zero}
              onChange={(value) => setZero(value as "free" | "zero")}
              options={ZEROS}
            />
            <SelectField
              label="Weights"
              value={weighting}
              onChange={(value) => setWeighting(value as Weighting)}
              options={FITS}
            />
            <TextField
              label="Unit of concentration"
              value={unit}
              onChange={setUnit}
              maxLength={20}
            />
            <TextField
              label="Name of the signal"
              value={signalName}
              onChange={setSignalName}
              maxLength={40}
            />
          </div>
          <NumberField
            label="Dilution of the samples (optional)"
            value={dilution}
            onChange={setDilution}
            error={factor.error}
            placeholder="1"
            suffix="×"
          />
          <FigureActions
            onClear={() => {
              setText("");
              setSignals("");
              setDilution("");
            }}
          />
        </>
      }
      results={
        line && equation ? (
          <>
            {results.length === 1 ? (
              <ResultHero
                label="Your sample"
                value={`${formatFigures(results[0].value, 4)}${suffix}`}
                note={
                  results[0].error !== undefined &&
                  `± ${formatFigures(results[0].error, 2)}${suffix} (one standard deviation)`
                }
              />
            ) : (
              <ResultHero
                label="Calibration line"
                value={equation}
                note={`R² = ${formatNumber(line.r2, 5)}`}
              />
            )}
            {isOutside && (
              <p className="text-sm leading-relaxed text-danger">
                A sample lies outside your standards. The line isn&apos;t proven
                there. Dilute the sample or add a standard.
              </p>
            )}
            <ResultRows
              rows={[
                { label: "Slope", value: formatFigures(line.slope, 5) },
                ...(line.isThroughZero
                  ? []
                  : [
                      {
                        label: "Intercept",
                        value: formatFigures(line.intercept, 4),
                      },
                    ]),
                { label: "R²", value: formatNumber(line.r2, 5) },
                ...(line.isThroughZero
                  ? []
                  : [
                      {
                        label: "Correlation, r",
                        value: formatNumber(
                          Math.sign(line.slope) *
                            Math.sqrt(Math.max(line.r2, 0)),
                          5,
                        ),
                      },
                    ]),
                {
                  label: "Residual standard deviation",
                  value: formatFigures(line.residual, 3),
                },
                ...(limits
                  ? [
                      {
                        label: "Detection limit, 3.3σ/S",
                        value: `${formatFigures(limits.detection, 3)}${suffix}`,
                      },
                      {
                        label: "Quantitation limit, 10σ/S",
                        value: `${formatFigures(limits.quantitation, 3)}${suffix}`,
                      },
                    ]
                  : []),
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            {listError
              ? "Correct the list of standards"
              : problem && PROBLEMS[problem]}
          </ResultEmpty>
        )
      }
      working={
        line &&
        equation && (
          <div className="space-y-5">
            {results.length > 0 && (
              <FigureTable
                caption="Samples"
                head={["Signal", "Concentration", "± 1 SD", "Range"]}
                rows={results.map(({ signal, value, error, note }) => [
                  formatFigures(signal, 6),
                  `${formatFigures(value, 4)}${suffix}`,
                  error === undefined ? "–" : formatFigures(error, 2),
                  note,
                ])}
                note={
                  times > 1
                    ? `Multiplied by the dilution of ${formatNumber(times, 3)}.`
                    : "Concentration = (signal − intercept) ÷ slope."
                }
              />
            )}
            <DrawingOutput
              drawing={drawCurve({
                points,
                line,
                unknowns: results.map(({ signal, read }) => ({
                  x: read,
                  y: signal,
                })),
                equation: `${equation}, R² = ${formatNumber(line.r2, 5)}`,
                xTitle: `Concentration${unit.trim() && ` (${unit.trim()})`}`,
                yTitle: signalName.trim() || "Signal",
              })}
              alt={`Calibration line ${equation} with ${points.length} standards`}
              filename="calibration-curve"
              smallest={12}
            />
            <FigureTable
              caption="How well each standard fits"
              head={["Standard", "Signal", "Read back", "Recovery"]}
              rows={points.map(({ x, y }) => {
                const back = concentrationAt(line, y);
                return [
                  formatFigures(x, 5),
                  formatFigures(y, 5),
                  formatFigures(back, 4),
                  x ? `${formatNumber((back / x) * 100, 1)}%` : "–",
                ];
              })}
              note="Read back is the concentration the line gives for the standard's own signal."
            />
          </div>
        )
      }
    />
  );
};

export default CalibrationCurveCalculator;
