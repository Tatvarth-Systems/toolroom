"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { useDataSource } from "@/tools/data/_table/data-input";
import { PairRows, type PairRow } from "@/tools/developer/_kit/pair-rows";
import { useWorkerTask } from "@/tools/developer/_kit/use-worker-task";

import { formatNumber, plural } from "../_kit/format";
import { TextTool } from "../_kit/text-tool";
import {
  DEFAULT_REPLACE_OPTIONS,
  type ReplaceOptions,
  type ReplaceReport,
  type ReplaceTask,
} from "./logic";

// Rules run in a worker so a runaway pattern can be stopped; the server never runs them.
const createWorker = import.meta.env.SSR
  ? null
  : () =>
      new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });

type CheckKey = keyof ReplaceOptions;

const CHECKS: readonly { key: CheckKey; label: string }[] = [
  { key: "matchCase", label: "Match case" },
  { key: "wholeWord", label: "Whole words only" },
  { key: "regex", label: "Regular expressions" },
  { key: "keepCapitals", label: "Keep capitals (cat → Dog for Cat)" },
];

const EMPTY_RULE: PairRow = { key: "", value: "" };

const SAMPLE = `Dear Customer,

Your order from Acme Traders has been dispatched. Acme Traders will deliver it within 3 working days.

For questions, write to support@acmetraders.example or call ACME TRADERS on 1800 123 4567.`;

/** Says how many replacements the rules made. */
const describeReport = (report: ReplaceReport, rules: number): string => {
  if (!report.total) return "No matches found";
  const made = `${plural(report.total, "replacement")} made`;
  return rules > 1 ? `${made} by ${formatNumber(rules)} rules` : made;
};

/** Find and replace text with one or more rules, in plain text or with regular expressions. */
const FindAndReplace = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [rows, setRows] = useState<PairRow[]>([EMPTY_RULE]);
  const [options, setOptions] = useState<ReplaceOptions>(
    DEFAULT_REPLACE_OPTIONS,
  );

  const task = useMemo<ReplaceTask | null>(() => {
    const rules = rows.map((row) => ({ find: row.key, replace: row.value }));
    return text && rules.some((rule) => rule.find)
      ? { text, rules, options }
      : null;
  }, [text, rows, options]);
  const outcome = useWorkerTask<ReplaceTask, ReplaceReport>(task, createWorker);
  const report = outcome?.state === "done" ? outcome.result : undefined;

  const error =
    outcome?.state === "timeout"
      ? "A rule took too long and was stopped. Its pattern is probably repeating a repeat, such as (a+)+; simplify it and try again."
      : outcome?.state === "failed"
        ? "The rules couldn't be run. Check the patterns and try again."
        : undefined;
  const ruleCount = rows.filter((row) => row.key).length;

  return (
    <TextTool
      source={source}
      options={
        <>
          <div className="w-full">
            <PairRows
              label="Find and replace rules"
              rows={rows}
              onChange={setRows}
              empty={EMPTY_RULE}
              keyLabel="Find"
              valueLabel="Replace with"
              addLabel="Add another rule"
              note={(row, index) => {
                const rule = task && report?.rules[index];
                if (!row.key || !rule) return null;
                return rule.error ? (
                  <p className="text-xs text-danger">{rule.error}</p>
                ) : (
                  <p className="text-xs text-muted">
                    {rule.count
                      ? `${plural(rule.count, "match", "matches")} replaced`
                      : "No matches"}
                  </p>
                );
              }}
            />
          </div>
          {CHECKS.filter(
            (check) =>
              check.key !== "keepCapitals" ||
              (!options.matchCase && !options.regex),
          ).map(({ key, label }) => (
            <Checkbox
              key={key}
              label={label}
              checked={options[key]}
              onChange={(event) => {
                const { checked } = event.target;
                setOptions((current) => ({ ...current, [key]: checked }));
              }}
            />
          ))}
        </>
      }
      input={{
        label: "Your text",
        placeholder: "Paste or type the text to change…",
        sample: SAMPLE,
      }}
      output={{
        label: "Result",
        value: task ? (report?.text ?? "") : text,
        placeholder: task ? "No result" : "Add a rule above to see the result",
        filename: "replaced.txt",
      }}
      summary={task && report ? describeReport(report, ruleCount) : undefined}
      error={error}
    />
  );
};

export default FindAndReplace;
