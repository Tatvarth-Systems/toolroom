"use client";

import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import {
  FigureActions,
  FigureTable,
  useFigures,
} from "@/components/tool/figures";
import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { formatNumber } from "@/lib/money";
import { DrawingOutput } from "@/tools/office/_kit/drawing-output";

import { drawLines } from "../_kit/line-chart";
import { SheetInput } from "../_kit/sheet-input";
import {
  declineAt,
  fitBest,
  fitCurve,
  forecast,
  MOST_YEARS,
  pickPoints,
  rateAt,
  readHistory,
  YEAR,
} from "./logic";

const SAMPLE = `Month	Rate
Jan-24	86.0
Feb-24	84.1
Mar-24	81.2
Apr-24	80.0
May-24	77.1
Jun-24	76.2
Jul-24	73.4
Aug-24	0
Sep-24	71.3
Oct-24	69.0
Nov-24	68.1
Dec-24	66.0
Jan-25	65.2
Feb-25	63.4
Mar-25	62.6
Apr-25	60.9
May-25	60.1
Jun-25	58.8
Jul-25	57.3
Aug-25	56.8
Sep-25	55.2
Oct-25	54.7
Nov-25	53.3
Dec-25	52.6`;

const UNITS = [
  { value: "m³", label: "m³" },
  { value: "t", label: "Tonnes" },
  { value: "bbl", label: "Barrels" },
  { value: "thousand SCM", label: "Thousand SCM of gas" },
  { value: "Mscf", label: "Mscf of gas" },
] as const;

const KINDS = [
  { value: "rate", label: "Rate for a day" },
  { value: "total", label: "Total for the month" },
] as const;

const MODELS = [
  { value: "exponential", label: "Exponential (b = 0)" },
  { value: "best", label: "Hyperbolic, best b" },
  { value: "harmonic", label: "Harmonic (b = 1)" },
] as const;

type Model = (typeof MODELS)[number]["value"];

/** Writes a number with fewer decimals as it grows. */
const plain = (value: number): string =>
  formatNumber(value, value >= 1000 ? 0 : value >= 10 ? 1 : 3);

/** Fits decline curves to a production history and forecasts to a least rate. */
const DeclineCurveCalculator = () => {
  const [text, setText] = useState(SAMPLE);
  const [unit, setUnit] = useState("m³");
  const [kind, setKind] = useState<"rate" | "total">("rate");
  const [model, setModel] = useState<Model>("exponential");
  const [from, setFrom] = useState<"peak" | "all">("peak");
  const [axis, setAxis] = useState<"log" | "plain">("log");
  const { figure, clear } = useFigures({ limit: "10" });
  const limit = figure("limit", { exclusiveMin: true, max: 1e9 });
  const history = useMemo(
    () => readHistory(text, kind === "total"),
    [text, kind],
  );
  const { points, startDay } = useMemo(
    () => pickPoints(history.rows, from === "peak"),
    [history, from],
  );
  const fits = useMemo(
    () =>
      points.length >= 3
        ? {
            exponential: fitCurve(points, 0),
            best: fitBest(points),
            harmonic: fitCurve(points, 1),
          }
        : undefined,
    [points],
  );
  const lastRow = history.rows[history.rows.length - 1];
  const now = lastRow && (lastRow.day + lastRow.days - startDay) / YEAR;
  const isFalling =
    fits &&
    now !== undefined &&
    rateAt(fits.exponential, now) < fits.exponential.initial * 0.995;
  const ready = !history.problem && fits && isFalling && limit.number;
  const curve = fits?.[model];
  const past = history.rows.reduce(
    (sum, { rate, days }) => sum + rate * days,
    0,
  );
  const ahead =
    ready && curve ? forecast(curve, now, limit.number!) : undefined;
  const isDone = ahead && ahead.remaining <= 0;

  /** Writes a time in years since the start of the fit as a month, or as years from now without dates. */
  const writeEnd = (years: number): string =>
    history.start === undefined
      ? `in ${formatNumber(years - now!, 1)} years`
      : new Intl.DateTimeFormat("en-GB", {
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        }).format(history.start + (startDay + years * YEAR) * 86_400_000);

  const checks: Check[] =
    ahead && curve
      ? [
          ...(ahead.isCut
            ? [
                {
                  level: "advice" as const,
                  text: `The rate stays above the limit for more than ${MOST_YEARS} years. The forecast stops there and says little.`,
                },
              ]
            : []),
          ...(model === "best" && curve.b > 0.99
            ? [
                {
                  level: "advice" as const,
                  text: "The best b sits at its cap of 1. The well may not have settled yet. Fit later months only.",
                },
              ]
            : []),
          ...(points.length < 12
            ? [
                {
                  level: "advice" as const,
                  text: `Only ${points.length} points. Use a year or more before you trust the forecast.`,
                },
              ]
            : []),
          ...(curve.r2 < 0.9
            ? [
                {
                  level: "advice" as const,
                  text: "The points scatter widely around the curve. Look for shut-ins, chokes or workovers in the history.",
                },
              ]
            : []),
          ...(history.skipped > 1
            ? [
                {
                  level: "advice" as const,
                  text: `${history.skipped} lines without a readable figure were left out.`,
                },
              ]
            : []),
        ]
      : [];
  const perDay = `${unit} a day`;

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <SheetInput
              label="Production history"
              hint="A date and a figure on each line, or figures alone for one month each. No name of a well or field is needed."
              value={text}
              onChange={setText}
              error={history.problem}
            />
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <SelectField
                label="The figures are"
                value={kind}
                onChange={(value) => setKind(value as typeof kind)}
                options={KINDS}
              />
              <SelectField
                label="Unit"
                value={unit}
                onChange={setUnit}
                options={UNITS}
              />
              <SelectField
                label="Fit"
                value={from}
                onChange={(value) => setFrom(value as typeof from)}
                options={[
                  { value: "peak", label: "From the highest rate on" },
                  { value: "all", label: "All figures" },
                ]}
                hint="Months without production are left out"
              />
              <SelectField
                label="Curve"
                value={model}
                onChange={(value) => setModel(value as Model)}
                options={MODELS}
              />
              <NumberField
                label={`Least rate worth producing, ${perDay}`}
                {...limit.props}
              />
            </div>
            <FigureActions
              onClear={() => {
                clear();
                setText("");
              }}
            >
              <Button variant="ghost" size="sm" onClick={() => setText(SAMPLE)}>
                <Sparkles aria-hidden="true" />
                Sample
              </Button>
            </FigureActions>
          </>
        }
        results={
          ahead && curve && now !== undefined ? (
            <>
              <ResultHero
                label="Still to come"
                value={`${plain(Math.max(0, ahead.remaining))} ${unit}`}
                note={
                  isDone
                    ? "The curve is already at the least rate"
                    : ahead.isCut
                      ? `In the next ${MOST_YEARS} years`
                      : `Until ${formatNumber(limit.number!)} ${perDay}, ${writeEnd(ahead.end)}`
                }
              />
              <ResultRows
                rows={[
                  {
                    label: "Produced so far, in this list",
                    value: `${plain(past)} ${unit}`,
                  },
                  {
                    label: "Together (EUR)",
                    value: `${plain(past + Math.max(0, ahead.remaining))} ${unit}`,
                    strong: true,
                  },
                  {
                    label: "Rate now, by the curve",
                    value: `${plain(rateAt(curve, now))} ${perDay}`,
                  },
                  {
                    label: "Falls in the next year by",
                    value: `${formatNumber((1 - rateAt(curve, now + 1) / rateAt(curve, now)) * 100, 1)}%`,
                  },
                  {
                    label: "Nominal decline now",
                    value: `${formatNumber(declineAt(curve, now) * 100, 1)}% a year`,
                  },
                  { label: "b", value: formatNumber(curve.b, 2) },
                  {
                    label: "R² (log of rate)",
                    value: formatNumber(curve.r2, 4),
                  },
                ]}
              />
              <CheckList checks={checks} />
            </>
          ) : (
            <ResultEmpty>
              {history.problem
                ? "Correct the history"
                : fits && !isFalling
                  ? "The rate isn't falling, so there is no decline to fit"
                  : !points.length
                    ? "Paste or open a production history"
                    : points.length < 3
                      ? "Enter at least three figures from the highest rate on"
                      : "Enter the least rate"}
            </ResultEmpty>
          )
        }
      />
      {ready && ahead && curve && now !== undefined && fits && (
        <>
          <FigureTable
            caption="How much the choice of curve matters"
            head={["Curve", "b", "R²", `To come, ${unit}`, "Least rate"]}
            rows={MODELS.map(({ value, label }) => {
              const one = fits[value];
              const next = forecast(one, now, limit.number!);
              return [
                label,
                formatNumber(one.b, 2),
                formatNumber(one.r2, 4),
                plain(Math.max(0, next.remaining)),
                next.isCut
                  ? `after ${MOST_YEARS} years`
                  : next.remaining <= 0
                    ? "reached"
                    : writeEnd(next.end),
              ];
            })}
            note="All three often fit the past equally well and part only in the forecast. Treat the gap between them as your uncertainty."
          />
          <div className="space-y-3">
            <SegmentedControl
              label="Scale of the rate"
              options={[
                { value: "log", label: "Logarithmic" },
                { value: "plain", label: "Linear" },
              ]}
              value={axis}
              onChange={setAxis}
            />
            <DrawingOutput
              drawing={drawLines({
                series: [
                  {
                    name: "Forecast",
                    color: "#ea580c",
                    isDashed: true,
                    points: Array.from({ length: 101 }, (_, step) => {
                      const years = (ahead.end * step) / 100;
                      return { x: years, y: rateAt(curve, years) };
                    }),
                  },
                  {
                    name: "Produced",
                    color: "#2563eb",
                    isDots: true,
                    points: points.map(({ years, rate }) => ({
                      x: years,
                      y: rate,
                    })),
                  },
                ],
                limits: [
                  {
                    y: limit.number!,
                    name: "Least rate",
                    color: "#b91c1c",
                  },
                ],
                xTitle: "Years since the first point of the fit",
                yTitle: `Rate, ${perDay}`,
                isLog: axis === "log",
              })}
              alt={`Production history with ${points.length} points and a forecast`}
              filename="decline-curve"
              smallest={12}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default DeclineCurveCalculator;
