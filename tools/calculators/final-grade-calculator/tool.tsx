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
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { formatNumber, formatPercent } from "@/lib/money";

import { marksNeeded, scoreNeeded } from "./logic";

const MODES = [
  { value: "marks", label: "By marks" },
  { value: "weight", label: "By weightage" },
] as const;

const TARGETS = [40, 50, 60, 70, 80, 90];

/** Finds what a student needs in the final exam, from marks or from percentages and weightage. */
const FinalGradeCalculator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("marks");
  const { figure, clear } = useFigures({
    scored: "21",
    scoredOf: "30",
    finalOf: "70",
    target: "60",
    minimum: "35",
    current: "78",
    weight: "40",
    aim: "80",
  });
  const scoredOf = figure("scoredOf", { exclusiveMin: true, max: 10_000 });
  const scored = figure("scored", { max: scoredOf.number ?? 10_000 });
  const finalOf = figure("finalOf", { exclusiveMin: true, max: 10_000 });
  const target = figure("target", { max: 100 });
  const minimum = figure("minimum", { max: 100 });
  const current = figure("current", { max: 100 });
  const weight = figure("weight", { exclusiveMin: true, max: 100 });
  const aim = figure("aim", { max: 100 });

  const paper =
    mode === "marks" &&
    scored.number !== undefined &&
    scoredOf.number !== undefined &&
    finalOf.number !== undefined &&
    !minimum.error
      ? {
          scored: scored.number,
          scoredOf: scoredOf.number,
          finalOf: finalOf.number,
          finalMinimum: minimum.number ?? 0,
        }
      : undefined;
  const marks =
    paper && target.number !== undefined
      ? { ...marksNeeded({ ...paper, target: target.number }), paper }
      : undefined;
  const share =
    mode === "weight" &&
    current.number !== undefined &&
    weight.number !== undefined &&
    aim.number !== undefined
      ? {
          current: current.number,
          weight: weight.number,
          aim: aim.number,
          score: scoreNeeded(current.number, weight.number, aim.number),
        }
      : undefined;

  const rows = paper
    ? TARGETS.map((goal) => {
        const need = marksNeeded({ ...paper, target: goal });
        return {
          label: `For ${goal}% overall`,
          value: need.possible
            ? `${need.marks} of ${formatNumber(paper.finalOf)}`
            : "Out of reach",
        };
      })
    : share
      ? TARGETS.map((goal) => {
          const need = scoreNeeded(share.current, share.weight, goal);
          return {
            label: `For ${goal}% overall`,
            value:
              need > 100
                ? "Out of reach"
                : need <= 0
                  ? "Already safe"
                  : formatPercent(need),
          };
        })
      : [];
  const hero = marks
    ? marks.possible
      ? {
          value: `${marks.marks} of ${formatNumber(marks.paper.finalOf)}`,
          note: marks.heldByMinimum
            ? `${marks.forTarget} would do for ${target.number}%, but the final has its own pass mark of ${marks.marks}`
            : `That is ${formatPercent(marks.percentOfFinal)} of the paper, for ${target.number}% overall`,
          bad: false,
        }
      : {
          value: "Out of reach",
          note: `Full marks would give ${formatPercent(((marks.paper.scored + marks.paper.finalOf) / (marks.paper.scoredOf + marks.paper.finalOf)) * 100)} overall`,
          bad: true,
        }
    : share && {
        value:
          share.score > 100
            ? "Out of reach"
            : share.score <= 0
              ? "Already safe"
              : formatPercent(share.score),
        note:
          share.score > 100
            ? `Full marks would give ${formatPercent((share.current * (100 - share.weight)) / 100 + share.weight)} overall`
            : `To finish on ${share.aim}% overall`,
        bad: share.score > 100,
      };

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="How your course is marked"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {mode === "marks" ? (
              <>
                <NumberField
                  label="Marks you have"
                  hint="Internals, assignments and practicals"
                  {...scored.props}
                />
                <NumberField label="Out of" {...scoredOf.props} />
                <NumberField label="Final exam is out of" {...finalOf.props} />
                <NumberField
                  label="Overall target"
                  suffix="%"
                  {...target.props}
                />
                <NumberField
                  label="Pass mark in the final itself"
                  suffix="%"
                  hint="Leave blank if there isn't one"
                  {...minimum.props}
                />
              </>
            ) : (
              <>
                <NumberField
                  label="Your grade so far"
                  suffix="%"
                  hint="Without the final"
                  {...current.props}
                />
                <NumberField
                  label="Final counts for"
                  suffix="%"
                  {...weight.props}
                />
                <NumberField label="Overall target" suffix="%" {...aim.props} />
              </>
            )}
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        hero ? (
          <>
            <ResultHero
              label="You need in the final"
              value={hero.value}
              note={hero.note}
              tone={hero.bad ? "bad" : "default"}
            />
            <ResultRows rows={rows} />
            <CopyButton
              value={[
                `Needed in the final: ${hero.value}`,
                ...rows.map(({ label, value }) => `${label}: ${value}`),
              ].join("\n")}
              label="Copy results"
            />
          </>
        ) : (
          <ResultEmpty>
            {mode === "marks"
              ? "Enter your marks so far and your target"
              : "Enter your grade so far, the weightage and your target"}
          </ResultEmpty>
        )
      }
      working={
        marks ? (
          <Working
            steps={[
              {
                label: "Marks needed overall",
                sum: `${target.number}% × (${formatNumber(marks.paper.scoredOf)} + ${formatNumber(marks.paper.finalOf)})`,
                result: formatNumber(
                  ((target.number ?? 0) *
                    (marks.paper.scoredOf + marks.paper.finalOf)) /
                    100,
                ),
              },
              {
                label: "Take away what you have, rounded up",
                sum: `${formatNumber(((target.number ?? 0) * (marks.paper.scoredOf + marks.paper.finalOf)) / 100)} − ${formatNumber(marks.paper.scored)}`,
                result: formatNumber(marks.forTarget),
              },
              ...(marks.paper.finalMinimum > 0
                ? [
                    {
                      label: "Pass mark in the final, rounded up",
                      sum: `${marks.paper.finalMinimum}% × ${formatNumber(marks.paper.finalOf)}`,
                      result: formatNumber(
                        Math.ceil(
                          (marks.paper.finalMinimum * marks.paper.finalOf) /
                            100 -
                            1e-6,
                        ),
                      ),
                    },
                  ]
                : []),
            ]}
          />
        ) : (
          share && (
            <Working
              steps={[
                {
                  label: "What your grade so far is worth",
                  sum: `${share.current}% × ${formatNumber(100 - share.weight)}%`,
                  result: formatPercent(
                    (share.current * (100 - share.weight)) / 100,
                  ),
                },
                {
                  label: "What is left, over the final's weight",
                  sum: `(${share.aim} − ${formatNumber((share.current * (100 - share.weight)) / 100)}) ÷ ${share.weight}%`,
                  result: formatPercent(share.score),
                },
              ]}
            />
          )
        )
      }
    />
  );
};

export default FinalGradeCalculator;
