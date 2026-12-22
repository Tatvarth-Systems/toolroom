"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";

import type { OutputSeparator } from "../_kit/extract";
import { ExtractTool } from "../_kit/extract-tool";
import { plural } from "../_kit/format";
import type { NumberStyle } from "../_kit/numbers";
import { StatGrid } from "../_kit/stat-grid";
import {
  DEFAULT_NUMBER_OPTIONS,
  extractNumbers,
  numbersCsv,
  writeNumber,
  type NumberOptions,
  type NumberSort,
} from "./logic";

const STYLES = [
  { value: "dot", label: "1,234.56 (India, UK, US)" },
  { value: "comma", label: "1.234,56 (Europe)" },
] as const satisfies readonly { value: NumberStyle; label: string }[];

const SORTS = [
  { value: "found", label: "As found" },
  { value: "asc", label: "Smallest first" },
  { value: "desc", label: "Largest first" },
] as const satisfies readonly { value: NumberSort; label: string }[];

type CheckKey = "skipJoined" | "unique" | "plain";

const CHECKS: readonly { key: CheckKey; label: string }[] = [
  { key: "skipJoined", label: "Skip codes like A4 or H2O" },
  { key: "unique", label: "Remove duplicates" },
  { key: "plain", label: "Plain numbers (125000)" },
];

/** Formats a total with Indian grouping and up to two decimals. */
const total = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

const SAMPLE = `Team offsite expenses
Lunch at the venue: ₹1,240
Cab to the airport: ₹685.50
Hotel booking: ₹7,800
Refund from the caterer: -₹450
Printing and stationery: ₹320`;

/** Extract every number from text, with totals, and copy them as a column or CSV. */
const NumberExtractor = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<NumberOptions>(DEFAULT_NUMBER_OPTIONS);
  const [separator, setSeparator] = useState<OutputSeparator>("lines");
  const result = useMemo(() => extractNumbers(text, options), [text, options]);
  const { stats } = result;

  /** Changes some options. */
  const update = (change: Partial<NumberOptions>) =>
    setOptions((current) => ({ ...current, ...change }));

  return (
    <ExtractTool
      source={source}
      options={
        <>
          <InlineSelect
            label="Written as"
            value={options.style}
            options={STYLES}
            onChange={(style) => update({ style })}
          />
          {CHECKS.map(({ key, label }) => (
            <Checkbox
              key={key}
              label={label}
              checked={options[key]}
              onChange={(event) => update({ [key]: event.target.checked })}
            />
          ))}
          <InlineSelect
            label="Order"
            value={options.sort}
            options={SORTS}
            onChange={(sort) => update({ sort })}
          />
        </>
      }
      input={{
        label: "Text with numbers",
        placeholder:
          "Paste a bill, a statement, a report or any text with numbers…",
        sample: SAMPLE,
      }}
      items={result.numbers.map((number) => writeNumber(number, options.plain))}
      separator={separator}
      onSeparator={setSeparator}
      output={{
        label: "Numbers",
        placeholder: "Numbers found in your text appear here",
        filename: "numbers",
      }}
      csv={() => numbersCsv(result.numbers, options.unique)}
      summary={
        stats ? `${plural(stats.count, "number")} found` : "No numbers found"
      }
    >
      {stats && (
        <StatGrid
          className="sm:grid-cols-4"
          tiles={[
            { label: "Sum", value: total.format(stats.sum) },
            { label: "Average", value: total.format(stats.average) },
            { label: "Smallest", value: total.format(stats.min) },
            { label: "Largest", value: total.format(stats.max) },
          ]}
        />
      )}
    </ExtractTool>
  );
};

export default NumberExtractor;
