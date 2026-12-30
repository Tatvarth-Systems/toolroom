"use client";

import { useId, useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { CheckList, type Check } from "@/components/tool/check-list";
import { FigureActions, useFigures } from "@/components/tool/figures";
import { Working } from "@/components/tool/working";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SelectField } from "@/components/ui/select-field";
import { Textarea } from "@/components/ui/textarea";
import { formatNumber } from "@/lib/money";
import { parseNumberList } from "@/tools/calculators/_kit/number-list";

import { formatFigures } from "../_kit/amounts";
import { spreadOf } from "../_kit/statistics";
import {
  confidenceOf,
  criticalRange,
  dixon,
  grubbs,
  medianOf,
  MOST_RESULTS,
} from "./logic";

const BASES = [
  { value: "limit", label: "Repeatability limit, r" },
  { value: "deviation", label: "Standard deviation, sᵣ" },
] as const;

const ReplicateResultsChecker = () => {
  const id = useId();
  const [text, setText] = useState("11.0\n11.0\n10.8\n10.5");
  const [base, setBase] = useState<"limit" | "deviation">("deviation");
  const { figure, clear } = useFigures({ repeatability: "0.12", relative: "" });

  const { values, skipped } = parseNumberList(text);
  const isLong = values.length > MOST_RESULTS;
  const listError = skipped.length
    ? `Not a number: ${skipped.slice(0, 3).join(", ")}`
    : isLong
      ? `Up to ${MOST_RESULTS} results at a time`
      : undefined;
  const repeatability = figure("repeatability", { exclusiveMin: true });
  const relative = figure("relative", { exclusiveMin: true });
  const spread = listError ? undefined : spreadOf(values);
  const count = values.length;
  const [low, high] = [Math.min(...values), Math.max(...values)];
  // Rounded to clear the tiny errors of subtraction, so 10.5 and 10.6 are 0.1 apart.
  const range = Number((high - low).toPrecision(12));
  const deviation =
    repeatability.number &&
    (base === "limit" ? repeatability.number / 2.8 : repeatability.number);
  const allowed = deviation ? criticalRange(count, deviation) : undefined;
  const isWide =
    allowed !== undefined && range > Number(allowed.toPrecision(12));
  const byGrubbs = grubbs(values);
  const byDixon = dixon(values);
  const median = medianOf(values);

  const checks: Check[] = [];
  if (spread && count > 1) {
    if (allowed !== undefined)
      checks.push(
        isWide
          ? {
              level: "missing",
              text: `Range ${formatFigures(range, 4)} is above the ${formatFigures(allowed, 3)} allowed for ${count} results. ${
                count < 4
                  ? "Run one more test and check again."
                  : `Look for the cause. ISO 5725-6 then reports the median, ${formatFigures(median, 5)}, and says so.`
              }`,
            }
          : {
              level: "good",
              text: `Range ${formatFigures(range, 4)} is within the ${formatFigures(allowed, 3)} allowed for ${count} results. Report the mean.`,
            },
      );
    else if (deviation)
      checks.push({
        level: "advice",
        text: "The range is only checked for up to 20 results",
      });
    if (relative.number && spread.relative !== undefined)
      checks.push(
        spread.relative <= relative.number
          ? {
              level: "good",
              text: `RSD ${formatNumber(spread.relative, 2)}% keeps to your limit of ${formatNumber(relative.number, 2)}%`,
            }
          : {
              level: "missing",
              text: `RSD ${formatNumber(spread.relative, 2)}% is above your limit of ${formatNumber(relative.number, 2)}%`,
            },
      );
    for (const [name, sign, test] of [
      ["Grubbs", "G", byGrubbs],
      ["Dixon", "Q", byDixon],
    ] as const)
      if (test)
        checks.push({
          level: test.isOutlier ? "advice" : "good",
          text: `${name}: ${formatFigures(test.suspect, 6)} is ${test.isOutlier ? "an outlier" : "no outlier"} at 95% (${sign} = ${formatNumber(test.score, 3)}, limit ${formatNumber(test.limit, 3)})`,
        });
  }

  return (
    <CalculatorLayout
      inputs={
        <>
          <Field
            id={`${id}-results`}
            label="Results of the same sample"
            error={listError}
            hint="One in each line, or separated by spaces"
          >
            <Textarea
              id={`${id}-results`}
              value={text}
              onChange={(event) => setText(event.target.value)}
              spellCheck={false}
              aria-invalid={Boolean(listError)}
              aria-describedby={`${id}-results-message`}
              className="font-mono text-sm"
            />
          </Field>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <SelectField
              label="Your method states"
              value={base}
              onChange={(value) => setBase(value as "limit" | "deviation")}
              options={BASES}
            />
            <NumberField
              label="Its value (optional)"
              {...repeatability.props}
              hint="In the unit of the results"
            />
          </div>
          <NumberField
            label="Highest RSD allowed (optional)"
            {...relative.props}
            suffix="%"
          />
          <FigureActions
            onClear={() => {
              clear();
              setText("");
            }}
          />
        </>
      }
      results={
        spread && count > 1 ? (
          <>
            <ResultHero
              label="Mean"
              value={formatFigures(spread.mean, 5)}
              note={`${count} results, from ${formatFigures(low, 6)} to ${formatFigures(high, 6)}`}
            />
            <CheckList checks={checks} />
            <ResultRows
              rows={[
                { label: "Median", value: formatFigures(median, 5) },
                { label: "Range", value: formatFigures(range, 4) },
                ...(count === 2 && spread.mean
                  ? [
                      {
                        label: "Relative difference (RPD)",
                        value: `${formatNumber((range / Math.abs(spread.mean)) * 100, 2)}%`,
                      },
                    ]
                  : []),
                {
                  label: "Standard deviation",
                  value: formatFigures(spread.deviation ?? 0, 3),
                },
                ...(spread.relative === undefined
                  ? []
                  : [
                      {
                        label: "Relative (RSD)",
                        value: `${formatNumber(spread.relative, 2)}%`,
                      },
                    ]),
                {
                  label: "95% confidence of the mean",
                  value: `± ${formatFigures(confidenceOf(spread.deviation ?? 0, count), 3)}`,
                },
              ]}
            />
          </>
        ) : (
          <ResultEmpty>
            {listError
              ? "Correct the list of results"
              : "Enter two or more results to compare them"}
          </ResultEmpty>
        )
      }
      working={
        spread &&
        count > 1 && (
          <Working
            steps={[
              {
                label: "Range",
                sum: `${formatFigures(high, 6)} − ${formatFigures(low, 6)}`,
                result: formatFigures(range, 4),
              },
              ...(allowed !== undefined && deviation
                ? [
                    {
                      label: `Allowed range for ${count} results`,
                      sum: `${formatNumber(allowed / deviation, 1)} × ${formatFigures(deviation, 4)}`,
                      result: formatFigures(allowed, 3),
                    },
                  ]
                : []),
              ...(byGrubbs && spread.deviation
                ? [
                    {
                      label: "Grubbs: distance from the mean in SD",
                      sum: `|${formatFigures(byGrubbs.suspect, 6)} − ${formatFigures(spread.mean, 6)}| ÷ ${formatFigures(spread.deviation, 4)}`,
                      result: formatNumber(byGrubbs.score, 3),
                    },
                  ]
                : []),
              ...(byDixon
                ? [
                    {
                      label: "Dixon: gap to the next result ÷ range",
                      sum: `${formatFigures(byDixon.score * range, 4)} ÷ ${formatFigures(range, 4)}`,
                      result: formatNumber(byDixon.score, 3),
                    },
                  ]
                : []),
            ]}
          />
        )
      }
    />
  );
};

export default ReplicateResultsChecker;
