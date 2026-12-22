"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";

import { formatNumber, plural } from "../_kit/format";
import { TextTool } from "../_kit/text-tool";
import {
  DEFAULT_DUPLICATE_OPTIONS,
  removeDuplicateLines,
  type DuplicateOptions,
  type DuplicateResult,
  type DuplicateView,
  type RepeatedLine,
} from "./logic";

const VIEWS = [
  { value: "each-once", label: "Each line once" },
  { value: "only-unique", label: "Only lines that never repeat" },
  { value: "only-repeated", label: "Only repeated lines" },
] as const satisfies readonly { value: DuplicateView; label: string }[];

const KEEP = [
  { value: "first", label: "First copy" },
  { value: "last", label: "Last copy" },
] as const satisfies readonly {
  value: DuplicateOptions["keep"];
  label: string;
}[];

type CheckKey = "ignoreCase" | "trim" | "removeBlank";

const CHECKS: readonly { key: CheckKey; label: string }[] = [
  { key: "ignoreCase", label: "Ignore case" },
  { key: "trim", label: "Ignore spaces at line ends" },
  { key: "removeBlank", label: "Remove blank lines" },
];

/** Most repeated lines listed in the table. */
const MAX_ROWS = 200;
/** Line numbers shown for one repeated line. */
const MAX_LINE_NUMBERS = 12;

const SAMPLE = `priya@example.com
rahul@example.com
anita@example.com
Priya@example.com
vikram@example.com
rahul@example.com
meera@example.com
rahul@example.com`;

/** Says how many lines were kept and removed. */
const describeResult = (
  result: DuplicateResult,
  view: DuplicateView,
): string => {
  const appear = result.kept === 1 ? "appears" : "appear";
  if (view === "only-unique")
    return `${plural(result.kept, "line")} ${appear} only once`;
  if (view === "only-repeated")
    return `${plural(result.kept, "line")} ${appear} more than once`;
  return result.removed
    ? `${plural(result.removed, "line")} removed, ${plural(result.kept, "line")} left`
    : "No duplicate lines found";
};

/** Table of the lines that repeat, how often and where. */
const RepeatedTable = ({ rows }: { rows: readonly RepeatedLine[] }) => (
  <div className="overflow-x-auto rounded-lg border border-border">
    <table className="w-full text-left text-sm">
      <caption className="sr-only">Repeated lines</caption>
      <thead className="bg-surface-muted text-muted">
        <tr>
          <th className="px-3 py-2 font-medium">Repeated line</th>
          <th className="w-20 px-3 py-2 text-right font-medium">Times</th>
          <th className="px-3 py-2 font-medium">On lines</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {rows.slice(0, MAX_ROWS).map((row) => (
          <tr key={row.lines[0]}>
            <td className="max-w-0 truncate px-3 py-1.5 font-mono text-[13px]">
              {row.text}
            </td>
            <td className="px-3 py-1.5 text-right tabular-nums">
              {formatNumber(row.count)}
            </td>
            <td className="px-3 py-1.5 text-muted tabular-nums">
              {row.lines
                .slice(0, MAX_LINE_NUMBERS)
                .map(formatNumber)
                .join(", ")}
              {row.lines.length > MAX_LINE_NUMBERS && ", …"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    {rows.length > MAX_ROWS && (
      <p className="border-t border-border px-3 py-2 text-xs text-muted">
        Showing the {formatNumber(MAX_ROWS)} most repeated of{" "}
        {formatNumber(rows.length)} lines.
      </p>
    )}
  </div>
);

/** Remove duplicate lines from a list, or find which lines repeat. */
const RemoveDuplicateLines = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<DuplicateOptions>(
    DEFAULT_DUPLICATE_OPTIONS,
  );
  const result = useMemo(
    () => removeDuplicateLines(text, options),
    [text, options],
  );

  return (
    <TextTool
      source={source}
      list
      options={
        <>
          <SegmentedControl
            label="Result"
            options={VIEWS}
            value={options.view}
            onChange={(view) => setOptions((current) => ({ ...current, view }))}
          />
          {options.view !== "only-unique" && (
            <InlineSelect
              label="Keep the"
              value={options.keep}
              options={KEEP}
              onChange={(keep) =>
                setOptions((current) => ({ ...current, keep }))
              }
            />
          )}
          {CHECKS.filter(
            (check) =>
              check.key !== "removeBlank" || options.view === "each-once",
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
        label: "List with duplicates",
        placeholder: "Paste a list with one item on each line…",
        sample: SAMPLE,
      }}
      output={{
        label: VIEWS.find((view) => view.value === options.view)!.label,
        value: result.text,
        placeholder: "The list without duplicates appears here",
        filename: "without-duplicates.txt",
      }}
      summary={describeResult(result, options.view)}
    >
      {result.repeated.length > 0 && <RepeatedTable rows={result.repeated} />}
    </TextTool>
  );
};

export default RemoveDuplicateLines;
