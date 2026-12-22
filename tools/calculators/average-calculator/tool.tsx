"use client";

import { useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { formatNumber, roundTo } from "@/lib/money";

import { parseNumberList } from "../_kit/number-list";
import { summarise, weightedAverage } from "./logic";

const MODES = [
  { value: "list", label: "List of numbers" },
  { value: "weighted", label: "Weighted average" },
] as const;

const LIST_EXAMPLE = "72\n85\n85\n90\n64\n78";
const WEIGHTED_EXAMPLE = "Maths 85 4\nPhysics 72 3\nEnglish 90 2";

/** Formats a figure with up to four decimals. */
const show = (value: number): string => formatNumber(roundTo(value, 4), 4);

/** Writes the sum behind an average, shortened when the list is long. */
const writeSum = (values: readonly number[]): string =>
  values.length > 8
    ? `${values.slice(0, 4).map(show).join(" + ")} + … + ${show(values[values.length - 1])}`
    : values.map(show).join(" + ");

/** Average calculator for a plain list, with median, mode and spread, or a weighted average. */
const AverageCalculator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("list");
  const [list, setList] = useState(LIST_EXAMPLE);
  const [weighted, setWeighted] = useState(WEIGHTED_EXAMPLE);

  const { values, skipped } = parseNumberList(list);
  const summary = summarise(values);
  const weights = weightedAverage(weighted);

  const listRows = summary && [
    { label: "Median (middle)", value: show(summary.median), strong: true },
    {
      label: "Mode (most common)",
      value: summary.modes.length
        ? `${summary.modes.map(show).join(", ")} (${summary.modeCount} times)`
        : "None repeats",
      strong: true,
    },
    { label: "Count", value: formatNumber(summary.count) },
    { label: "Sum", value: show(summary.sum) },
    { label: "Smallest", value: show(summary.min) },
    { label: "Largest", value: show(summary.max) },
    { label: "Range", value: show(summary.max - summary.min) },
    { label: "Lower quartile", value: show(summary.lowerQuartile) },
    { label: "Upper quartile", value: show(summary.upperQuartile) },
    {
      label: "Standard deviation (sample)",
      value:
        summary.sampleDeviation === undefined
          ? "Needs 2 numbers"
          : show(summary.sampleDeviation),
    },
    {
      label: "Standard deviation (population)",
      value: show(summary.populationDeviation),
    },
    ...(summary.geometricMean === undefined
      ? []
      : [{ label: "Geometric mean", value: show(summary.geometricMean) }]),
  ];

  return (
    <div className="space-y-5">
      <SegmentedControl
        label="Kind of average"
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      {mode === "list" ? (
        <CalculatorLayout
          inputs={
            <>
              <TextField
                label="Your numbers"
                rows={8}
                value={list}
                onChange={setList}
                hint={
                  skipped.length > 0
                    ? `Left out ${skipped.length === 1 ? "1 entry that isn't a number" : `${skipped.length} entries that aren't numbers`}: ${skipped.slice(0, 3).join(", ")}`
                    : "One on each line, or separated by commas or spaces. Paste a column from Excel."
                }
              />
              <FigureActions onClear={() => setList("")} />
            </>
          }
          results={
            summary && listRows ? (
              <>
                <ResultHero label="Average (mean)" value={show(summary.mean)} />
                <ResultRows rows={listRows} />
                <CopyButton
                  value={[
                    `Mean: ${show(summary.mean)}`,
                    ...listRows.map(({ label, value }) => `${label}: ${value}`),
                  ].join("\n")}
                  label="Copy results"
                />
              </>
            ) : (
              <ResultEmpty>Enter some numbers to see their average</ResultEmpty>
            )
          }
          working={
            summary && (
              <Working
                steps={[
                  {
                    label: "Add the numbers",
                    sum: writeSum(values),
                    result: show(summary.sum),
                  },
                  {
                    label: "Divide by how many there are",
                    sum: `${show(summary.sum)} ÷ ${formatNumber(summary.count)}`,
                    result: show(summary.mean),
                  },
                ]}
              />
            )
          }
        />
      ) : (
        <CalculatorLayout
          inputs={
            <>
              <TextField
                label="Value and weight on each line"
                rows={8}
                value={weighted}
                onChange={setWeighted}
                error={
                  weights.badLines.length > 0
                    ? `Line ${weights.badLines.slice(0, 5).join(", ")}: needs a value and then its weight, such as 85 4`
                    : undefined
                }
                hint="The value first, then its weight. You can put a name in front."
              />
              <FigureActions onClear={() => setWeighted("")} />
            </>
          }
          results={
            weights.mean !== undefined ? (
              <>
                <ResultHero
                  label="Weighted average"
                  value={show(weights.mean)}
                />
                <ResultRows
                  rows={[
                    {
                      label: "Without weights",
                      value: show(
                        weights.rows.reduce((sum, row) => sum + row.value, 0) /
                          weights.rows.length,
                      ),
                    },
                    { label: "Total weight", value: show(weights.totalWeight) },
                    {
                      label: "Lines used",
                      value: formatNumber(weights.rows.length),
                    },
                  ]}
                />
                <CopyButton value={show(weights.mean)} label="Copy average" />
              </>
            ) : (
              <ResultEmpty>Enter values with their weights</ResultEmpty>
            )
          }
          working={
            weights.mean !== undefined && (
              <Working
                steps={[
                  {
                    label: "Multiply each value by its weight and add",
                    sum:
                      weights.rows.length > 6
                        ? `${weights.rows.length} products`
                        : weights.rows
                            .map(
                              (row) =>
                                `${show(row.value)} × ${show(row.weight)}`,
                            )
                            .join(" + "),
                    result: show(weights.totalProduct),
                  },
                  {
                    label: "Divide by the total weight",
                    sum: `${show(weights.totalProduct)} ÷ ${show(weights.totalWeight)}`,
                    result: show(weights.mean),
                  },
                ]}
              />
            )
          }
        />
      )}
    </div>
  );
};

export default AverageCalculator;
