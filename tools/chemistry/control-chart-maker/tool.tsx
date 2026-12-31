"use client";

import { useId, useState } from "react";

import {
  CalculatorLayout,
  ResultEmpty,
  ResultHero,
  ResultRows,
} from "@/components/tool/calculator";
import { FigureActions, FigureTable } from "@/components/tool/figures";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { Textarea } from "@/components/ui/textarea";
import { formatNumber, readNumber } from "@/lib/money";
import { DrawingOutput } from "@/tools/office/_kit/drawing-output";

import { formatFigures } from "../_kit/amounts";
import { drawControlChart } from "./chart";
import {
  checkRules,
  limitsFrom,
  MOST_RESULTS,
  readResults,
  RULES,
  scoreOf,
  type RuleId,
} from "./logic";

const EXAMPLE = [
  99.8, 100.4, 100.1, 99.5, 100.7, 99.9, 100.2, 99.3, 100.5, 100.0, 99.7, 100.9,
  100.3, 99.6, 100.1, 99.4, 100.6, 99.9, 100.2, 99.8, 100.4, 101.2, 101.3,
  100.1, 98.3, 99.9, 100.6, 100.8, 100.7, 101.0,
].join("\n");

const SOURCES = [
  { value: "results", label: "From my first results" },
  { value: "own", label: "I have mean and SD" },
] as const;

const RUNS = ["1", "2", "3", "4"].map((value) => ({
  value,
  label: value === "1" ? "1 result" : `${value} results`,
}));

const ControlChartMaker = () => {
  const id = useId();
  const [text, setText] = useState(EXAMPLE);
  const [title, setTitle] = useState("Control sample, assay in %");
  const [source, setSource] = useState<"results" | "own">("results");
  const [first, setFirst] = useState("20");
  const [ownMean, setOwnMean] = useState("100");
  const [ownDeviation, setOwnDeviation] = useState("0.5");
  const [perRun, setPerRun] = useState("1");
  const [rules, setRules] = useState<RuleId[]>(RULES.map(({ id }) => id));

  const { results, wrong } = readResults(text);
  const count = readNumber(first, { min: 2, integer: true });
  const mean = readNumber(ownMean, { min: -Infinity });
  const deviation = readNumber(ownDeviation, { exclusiveMin: true });
  const isLong = results.length > MOST_RESULTS;
  const listError = isLong
    ? `Up to ${MOST_RESULTS} results at a time`
    : wrong.length
      ? `Line ${wrong.slice(0, 5).join(", ")} doesn't end with a number`
      : undefined;
  const used = Math.min(count.value ?? 0, results.length);
  const limits =
    source === "own"
      ? { mean: mean.value, deviation: deviation.value }
      : used > 1
        ? limitsFrom(results, used)
        : undefined;
  const isReady =
    !listError &&
    results.length > 0 &&
    limits?.mean !== undefined &&
    Boolean(limits.deviation);
  const [center, spread] = [limits?.mean ?? 0, limits?.deviation ?? 0];
  const scores = isReady
    ? results.map(({ value }) => scoreOf(value, center, spread))
    : [];
  const broken = checkRules(scores, rules, Number(perRun));
  const flagged = results
    .map((result, index) => ({
      ...result,
      score: scores[index],
      rules: broken[index] ?? [],
    }))
    .filter((result) => result.rules.length > 0);
  const rejected = flagged.filter(({ rules: list }) =>
    list.some((rule) => rule !== "1-2s"),
  );
  /** Writes a figure with decimals that suit the spread. */
  const write = (value: number): string =>
    formatNumber(
      value,
      Math.min(8, Math.max(0, 2 - Math.floor(Math.log10(spread || 1)))),
    );

  return (
    <CalculatorLayout
      inputs={
        <>
          <Field
            id={`${id}-results`}
            label="Results of the control sample"
            error={listError}
            hint="One in each line, oldest first. A date or batch may stand in front."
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
          <TextField
            label="Title of the chart"
            value={title}
            onChange={setTitle}
            maxLength={80}
          />
          <SegmentedControl
            label="Where the limits come from"
            options={SOURCES}
            value={source}
            onChange={setSource}
          />
          <div className="grid items-start gap-3 sm:grid-cols-2">
            {source === "own" ? (
              <>
                <NumberField
                  label="Mean"
                  value={ownMean}
                  onChange={setOwnMean}
                  error={mean.error}
                />
                <NumberField
                  label="Standard deviation"
                  value={ownDeviation}
                  onChange={setOwnDeviation}
                  error={deviation.error}
                />
              </>
            ) : (
              <NumberField
                label="Results that set the limits"
                value={first}
                onChange={setFirst}
                error={count.error}
                hint="20 or more give steady limits"
              />
            )}
            <SelectField
              label="Results in each run"
              value={perRun}
              onChange={setPerRun}
              options={RUNS}
            />
          </div>
          <fieldset className="space-y-2">
            <legend className="mb-1 text-sm font-medium">Westgard rules</legend>
            {RULES.map(({ id: rule, name, meaning }) => (
              <div key={rule}>
                <Checkbox
                  label={
                    <span>
                      <b className="font-medium">{name}</b>{" "}
                      <span className="text-muted">{meaning}</span>
                    </span>
                  }
                  className="items-start [&>input]:mt-0.5 [&>input]:shrink-0"
                  checked={rules.includes(rule)}
                  onChange={(event) =>
                    setRules((current) =>
                      event.target.checked
                        ? [...current, rule]
                        : current.filter((one) => one !== rule),
                    )
                  }
                />
              </div>
            ))}
          </fieldset>
          <FigureActions onClear={() => setText("")} />
        </>
      }
      results={
        isReady ? (
          <>
            <ResultHero
              label="Results that break a rule"
              value={`${rejected.length} of ${results.length}`}
              note={
                rejected.length
                  ? `First one: ${rejected[0].label}, rule ${rejected[0].rules.join(", ")}`
                  : flagged.length
                    ? "Warnings only"
                    : "No rule that you chose is broken"
              }
            />
            <ResultRows
              rows={[
                { label: "Mean", value: write(center) },
                {
                  label: "Standard deviation",
                  value: formatFigures(spread, 3),
                },
                ...(center
                  ? [
                      {
                        label: "Relative (CV)",
                        value: `${formatNumber((spread / Math.abs(center)) * 100, 2)}%`,
                      },
                    ]
                  : []),
                {
                  label: "Warning limits, ±2 SD",
                  value: `${write(center - 2 * spread)} to ${write(center + 2 * spread)}`,
                },
                {
                  label: "Action limits, ±3 SD",
                  value: `${write(center - 3 * spread)} to ${write(center + 3 * spread)}`,
                },
              ]}
            />
            {source === "results" && used < 20 && (
              <p className="text-sm leading-relaxed text-muted">
                The limits rest on {used} results. Set them again once you have
                20.
              </p>
            )}
            {perRun === "1" && rules.includes("R-4s") && (
              <p className="text-sm leading-relaxed text-muted">
                R-4s compares results within one run, so it needs two or more in
                each.
              </p>
            )}
          </>
        ) : (
          <ResultEmpty>
            {listError
              ? "Correct the list of results"
              : results.length && source === "results" && limits
                ? "The results that set the limits are all the same"
                : "Enter results, and a mean with its standard deviation, to see the chart"}
          </ResultEmpty>
        )
      }
      working={
        isReady && (
          <div className="space-y-5">
            <DrawingOutput
              drawing={drawControlChart({
                title: title.trim() || "Control chart",
                results,
                mean: center,
                deviation: spread,
                broken,
                write,
              })}
              alt={`Control chart of ${results.length} results; ${rejected.length} break a rule`}
              filename="control-chart"
              smallest={11}
            />
            {flagged.length > 0 && (
              <FigureTable
                caption="Results to look at"
                head={["Label", "Result", "SD from mean", "Rules"]}
                rows={flagged.map(({ label, value, score, rules: list }) => [
                  label,
                  formatFigures(value, 8),
                  `${score > 0 ? "+" : ""}${formatNumber(score, 2)}`,
                  list.join(", "),
                ])}
                note="A rule over several results is shown at the last one of them."
              />
            )}
          </div>
        )
      }
    />
  );
};

export default ControlChartMaker;
