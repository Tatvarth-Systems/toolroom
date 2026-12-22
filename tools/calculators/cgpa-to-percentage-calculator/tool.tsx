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
import { Field } from "@/components/ui/field";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { formatNumber, formatPercent } from "@/lib/money";

import { RULES, toCgpa, toPercent, type Rule } from "./logic";

const MODES = [
  { value: "percent", label: "CGPA to %" },
  { value: "cgpa", label: "% to CGPA" },
] as const;

/** Writes a rule's sum with numbers in it, leaving out the parts it doesn't use. */
const percentSum = (cgpa: number, { less, times, plus }: Rule): string =>
  `${less ? `(${cgpa} − ${less})` : cgpa} × ${times}${plus ? ` + ${plus}` : ""}`;

/** Writes the reverse sum, from a percentage to a CGPA. */
const cgpaSum = (percent: number, { less, times, plus }: Rule): string =>
  `${plus ? `(${percent} − ${plus})` : percent} ÷ ${times}${less ? ` + ${less}` : ""}`;

/** Converts between CGPA and percentage with the rule the visitor's university uses. */
const CgpaToPercentageCalculator = () => {
  const [mode, setMode] = useState<(typeof MODES)[number]["value"]>("percent");
  const [ruleId, setRuleId] = useState<string>(RULES[0].id);
  const { figure, clear } = useFigures(
    { cgpa: "8.2", percent: "75", times: "7.1", plus: "11" },
    { times: "7.1", plus: "11" },
  );
  const cgpa = figure("cgpa", { max: 10 });
  const percent = figure("percent", { max: 100 });
  const times = figure("times", { exclusiveMin: true, max: 100 });
  const plus = figure("plus", { max: 100 });

  const known = RULES.find(({ id }) => id === ruleId);
  const rule: Rule | undefined =
    known ??
    (times.number !== undefined && !plus.error
      ? { less: 0, times: times.number, plus: plus.number ?? 0 }
      : undefined);
  const toPercentMode = mode === "percent";
  const given = toPercentMode ? cgpa.number : percent.number;

  /** Converts the typed figure with one rule. */
  const convert = (using: Rule): number =>
    toPercentMode ? toPercent(given ?? 0, using) : toCgpa(given ?? 0, using);
  const answer =
    rule && given !== undefined ? { value: convert(rule), rule } : undefined;
  /** Writes an answer, or says that a rule can't give one. */
  const show = (value: number): string =>
    toPercentMode
      ? value > 100
        ? "Over 100%"
        : formatPercent(value)
      : value > 10 || value < 0
        ? "Not possible"
        : formatNumber(value);
  const possible =
    answer && answer.value >= 0 && answer.value <= (toPercentMode ? 100 : 10);

  return (
    <CalculatorLayout
      inputs={
        <>
          <SegmentedControl
            label="What to convert"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {toPercentMode ? (
              <NumberField
                label="Your CGPA"
                hint="On a scale of 10"
                {...cgpa.props}
              />
            ) : (
              <NumberField
                label="Your percentage"
                suffix="%"
                {...percent.props}
              />
            )}
            <Field
              id="cgpa-rule"
              label="Rule"
              hint={
                known
                  ? `Used by ${known.usedBy}`
                  : "Type the figures from your university's notice"
              }
            >
              <Select
                id="cgpa-rule"
                value={ruleId}
                onChange={(event) => setRuleId(event.target.value)}
                className="h-10 w-full"
                aria-describedby="cgpa-rule-message"
              >
                {RULES.map(({ id, label }) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
                <option value="own">My university&apos;s own rule</option>
              </Select>
            </Field>
            {!known && (
              <>
                <NumberField label="Multiply CGPA by" {...times.props} />
                <NumberField label="Then add" {...plus.props} />
              </>
            )}
          </div>
          <FigureActions onClear={clear} />
        </>
      }
      results={
        answer && given !== undefined ? (
          <>
            <ResultHero
              label={toPercentMode ? "Percentage" : "CGPA"}
              value={show(answer.value)}
              note={
                possible
                  ? "Use the rule printed by your own university"
                  : "This rule can't give that result. Check the figures."
              }
            />
            <div>
              <p className="mb-1 text-sm font-medium">With each common rule</p>
              <ResultRows
                rows={RULES.map((each) => ({
                  label: each.label,
                  value: show(convert(each)),
                  strong: each.id === ruleId,
                }))}
              />
            </div>
            {possible && (
              <CopyButton
                value={
                  toPercentMode
                    ? `CGPA ${given} = ${show(answer.value)} (${percentSum(given, answer.rule)})`
                    : `${given}% = CGPA ${show(answer.value)} (${cgpaSum(given, answer.rule)})`
                }
                label="Copy result"
              />
            )}
          </>
        ) : (
          <ResultEmpty>
            {toPercentMode ? "Enter your CGPA" : "Enter your percentage"}
          </ResultEmpty>
        )
      }
      working={
        answer &&
        possible &&
        given !== undefined && (
          <Working
            steps={[
              {
                label: "Put the figure into the rule",
                sum: toPercentMode
                  ? percentSum(given, answer.rule)
                  : cgpaSum(given, answer.rule),
                result: show(answer.value),
              },
            ]}
          />
        )
      }
    />
  );
};

export default CgpaToPercentageCalculator;
