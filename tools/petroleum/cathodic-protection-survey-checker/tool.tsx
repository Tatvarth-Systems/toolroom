"use client";

import { useMemo, useState } from "react";
import { Download, Sparkles } from "lucide-react";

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
import { SelectField } from "@/components/ui/select-field";
import { downloadText } from "@/lib/download";
import { formatNumber } from "@/lib/money";
import { writeCsv } from "@/tools/data/_table/csv";
import { DrawingOutput } from "@/tools/office/_kit/drawing-output";

import { drawLines } from "../_kit/line-chart";
import { SheetInput } from "../_kit/sheet-input";
import {
  CELLS,
  countStates,
  findStretches,
  judge,
  MOST_ROWS,
  readSurvey,
  type State,
} from "./logic";

const SAMPLE = `Chainage	ON (V)	OFF (V)	Natural (V)
0.000	-1.42	-1.08	-0.56
1.000	-1.38	-1.05	-0.57
2.010	-1.31	-1.01	-0.55
3.000	-1.22	-0.96	-0.58
4.020	-1.10	-0.89	-0.56
5.000	-1.02	-0.83	-0.55
6.000	-0.96	-0.79	-0.71
7.010	-0.94	-0.78	-0.70
8.000	-1.05	-0.87	-0.57
9.000	-1.21	-0.95	-0.56
10.000	-1.68	-1.24	-0.55
11.020	-1.45	-1.10	-0.56`;

const STATES: Record<State, string> = {
  good: "Protected",
  shift: "Protected, by 100 mV shift",
  under: "Under-protected",
  over: "Over the limit",
  unknown: "OFF reading needed",
};

const MOST_SHOWN = 300;

/** Checks pipe-to-soil potentials against the usual criteria and draws them along the line. */
const CathodicProtectionSurveyChecker = () => {
  const [text, setText] = useState(SAMPLE);
  const [cell, setCell] = useState("cse");
  const { figure, clear } = useFigures(
    { protect: "850", over: "1200" },
    { protect: "850", over: "1200" },
  );
  const protect = figure("protect", { min: 500, max: 1200 });
  const over = figure("over", { min: 850, max: 3000 });
  const survey = useMemo(() => readSurvey(text), [text]);
  const isOrdered =
    protect.number !== undefined &&
    over.number !== undefined &&
    protect.number < over.number;
  const points = useMemo(
    () =>
      isOrdered
        ? survey.readings.map((reading) =>
            judge(reading, {
              protect: -protect.number!,
              over: -over.number!,
              cell: CELLS.find(({ value }) => value === cell)!.shift,
            }),
          )
        : [],
    [survey, isOrdered, protect.number, over.number, cell],
  );
  const counts = countStates(points);
  const stretches = findStretches(points);
  const fine = counts.good + counts.shift;
  const failing = counts.under + counts.over;
  const isRound = points.length > 0 && fine === points.length;

  /** Writes a potential in volts. */
  const volts = (value?: number) =>
    value === undefined ? "–" : (value / 1000).toFixed(3);
  const head = ["Chainage", "ON, V", "OFF, V", "Natural, V", "Result"];
  /** Writes one point as a row. */
  const rowOf = ({ km, on, off, natural, state }: (typeof points)[number]) => [
    km.toFixed(3),
    volts(on),
    volts(off),
    volts(natural),
    STATES[state],
  ];
  const checks: Check[] = [
    ...(counts.unknown
      ? [
          {
            level: "advice" as const,
            text: `${formatNumber(counts.unknown)} points have only an ON reading. It includes the voltage drop in the soil, so it can't prove protection.`,
          },
        ]
      : []),
    ...(counts.odd
      ? [
          {
            level: "advice" as const,
            text: `At ${formatNumber(counts.odd)} points, OFF is more negative than ON. The columns may be swapped, or stray current is present.`,
          },
        ]
      : []),
    ...(survey.skipped
      ? [
          {
            level: "advice" as const,
            text: `${formatNumber(survey.skipped)} lines have no chainage or no reading and were left out.`,
          },
        ]
      : []),
    ...(survey.isCut
      ? [
          {
            level: "missing" as const,
            text: `Only the first ${formatNumber(MOST_ROWS)} lines were read.`,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <CalculatorLayout
        inputs={
          <>
            <SheetInput
              label="Readings along the line"
              hint="Chainage, ON, OFF and, if you have it, the natural potential. In V or mV, with or without the minus sign. Leave out names of lines and places."
              value={text}
              onChange={setText}
              error={survey.problem}
            />
            <SelectField
              label="Reference cell"
              value={cell}
              onChange={setCell}
              options={CELLS}
              hint="Results are shown against copper sulphate"
            />
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <NumberField
                label="Protected from"
                prefix="−"
                suffix="mV"
                hint="850 as a rule. Many specifications ask for 950 where soil bacteria are active."
                {...protect.props}
              />
              <NumberField
                label="Most negative OFF"
                prefix="−"
                suffix="mV"
                hint="1,200 is usual, to spare the coating. Yours may differ."
                {...over.props}
                error={
                  over.props.error ??
                  (over.number && protect.number && !isOrdered
                    ? "Must be more than the first limit"
                    : undefined)
                }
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
          points.length ? (
            <>
              <ResultHero
                label="Points that fail"
                value={`${formatNumber(failing)} of ${formatNumber(points.length)}`}
                note={
                  failing
                    ? `In ${formatNumber(stretches.length)} ${stretches.length === 1 ? "stretch" : "stretches"} of the line`
                    : isRound
                      ? "All points meet a criterion"
                      : "But some points need an OFF reading"
                }
                tone={failing ? "bad" : isRound ? "good" : "default"}
              />
              <ResultRows
                rows={[
                  { label: "Protected", value: formatNumber(counts.good) },
                  {
                    label: "Protected, by 100 mV shift",
                    value: formatNumber(counts.shift),
                  },
                  {
                    label: "Under-protected",
                    value: formatNumber(counts.under),
                    strong: counts.under > 0,
                  },
                  {
                    label: "Over the limit",
                    value: formatNumber(counts.over),
                    strong: counts.over > 0,
                  },
                  {
                    label: "OFF reading needed",
                    value: formatNumber(counts.unknown),
                  },
                ]}
              />
              <CheckList checks={checks} />
              <Button
                variant="secondary"
                onClick={() =>
                  downloadText(
                    writeCsv([head, ...points.map(rowOf)], {
                      bom: true,
                      guardFormulas: false,
                    }),
                    "cp-survey-checked.csv",
                    "text/csv",
                  )
                }
              >
                <Download aria-hidden="true" />
                All points as CSV
              </Button>
            </>
          ) : (
            <ResultEmpty>
              {survey.readings.length
                ? "Correct the limits"
                : "Paste or open your readings"}
            </ResultEmpty>
          )
        }
      />
      {points.length > 0 && (
        <>
          {stretches.length > 0 && (
            <FigureTable
              caption="Where to look"
              head={["From", "To", "Points", "Worst, V", "Problem"]}
              rows={stretches
                .slice(0, MOST_SHOWN)
                .map(({ from, to, points: count, worst, state }) => [
                  from.toFixed(3),
                  to.toFixed(3),
                  formatNumber(count),
                  volts(worst),
                  STATES[state],
                ])}
              note="A stretch joins neighbouring points that fail. The fault may begin anywhere between it and the next good point."
            />
          )}
          {points.length > 1 && (
            <DrawingOutput
              drawing={drawLines({
                series: (
                  [
                    ["ON", "on", "#a8a29e"],
                    ["OFF", "off", "#2563eb"],
                    ["Natural", "natural", "#ca8a04"],
                  ] as const
                )
                  .map(([name, key, color]) => ({
                    name,
                    color,
                    points: points.flatMap((point) =>
                      point[key] === undefined
                        ? []
                        : [{ x: point.km, y: point[key] }],
                    ),
                  }))
                  .filter((series) => series.points.length),
                limits: [
                  {
                    y: -protect.number!,
                    name: "Protected from here up",
                    color: "#15803d",
                  },
                  {
                    y: -over.number!,
                    name: "Most negative OFF",
                    color: "#b91c1c",
                  },
                ],
                xTitle: "Chainage",
                yTitle: "Potential, mV against CSE",
                isDown: true,
              })}
              alt={`Potentials at ${points.length} points; ${failing} fail`}
              filename="cp-survey"
              smallest={12}
            />
          )}
          <FigureTable
            caption="Every point"
            head={head}
            rows={points.slice(0, MOST_SHOWN).map(rowOf)}
            note={
              points.length > MOST_SHOWN
                ? `The first ${formatNumber(MOST_SHOWN)} are shown. The CSV has all.`
                : "Potentials against copper sulphate."
            }
          />
        </>
      )}
    </div>
  );
};

export default CathodicProtectionSurveyChecker;
