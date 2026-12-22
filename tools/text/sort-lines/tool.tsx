"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Shuffle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";

import { plural } from "../_kit/format";
import { TextTool } from "../_kit/text-tool";
import {
  DEFAULT_SORT_OPTIONS,
  sortLines,
  type SortBy,
  type SortOptions,
  type SortResult,
} from "./logic";

const SORT_BY = [
  { value: "text", label: "Alphabetical" },
  { value: "number", label: "Number in the line" },
  { value: "length", label: "Line length" },
  { value: "random", label: "Random (shuffle)" },
  { value: "reverse", label: "Reverse current order" },
] as const satisfies readonly { value: SortBy; label: string }[];

/** Direction labels in the words that suit each kind of sort. */
const DIRECTIONS: Partial<Record<SortBy, readonly [string, string]>> = {
  text: ["A to Z", "Z to A"],
  number: ["Smallest first", "Largest first"],
  length: ["Shortest first", "Longest first"],
};

type CheckKey =
  | "ignoreCase"
  | "natural"
  | "lastWord"
  | "trim"
  | "removeBlank"
  | "removeDuplicates";

const CHECKS: readonly { key: CheckKey; label: string; textOnly?: boolean }[] =
  [
    { key: "ignoreCase", label: "Ignore case" },
    { key: "natural", label: "Numbers in order (2 before 10)", textOnly: true },
    { key: "lastWord", label: "Sort by last word", textOnly: true },
    { key: "trim", label: "Trim spaces" },
    { key: "removeBlank", label: "Remove blank lines" },
    { key: "removeDuplicates", label: "Remove duplicates" },
  ];

const SAMPLE = `Pune
mumbai
Ahmedabad
Chennai

Bengaluru
Mumbai
Delhi
Kolkata
Hyderabad
Jaipur`;

/** Says how the lines were sorted and what was dropped. */
const describeSort = (result: SortResult, options: SortOptions): string => {
  const done = [`${plural(result.lines, "line")} sorted`];
  if (result.blankRemoved)
    done.push(`${plural(result.blankRemoved, "blank line")} removed`);
  if (result.duplicatesRemoved)
    done.push(`${plural(result.duplicatesRemoved, "duplicate")} removed`);
  if (options.by === "number" && result.withoutNumber)
    done.push(
      `${plural(result.withoutNumber, "line")} without a number put last`,
    );
  return done.join(", ");
};

/** Sort lines alphabetically, by number, by length or at random. */
const SortLines = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<SortOptions>(DEFAULT_SORT_OPTIONS);
  const [round, setRound] = useState(0);

  const result = useMemo(() => {
    // Listing the round makes Shuffle again draw a new order.
    void round;
    return sortLines(text, options);
  }, [text, options, round]);

  const directions = DIRECTIONS[options.by];

  return (
    <TextTool
      source={source}
      list
      options={
        <>
          <InlineSelect
            label="Sort by"
            value={options.by}
            options={SORT_BY}
            onChange={(by) => setOptions((current) => ({ ...current, by }))}
          />
          {directions && (
            <SegmentedControl
              label="Order"
              options={[
                { value: "asc", label: directions[0] },
                { value: "desc", label: directions[1] },
              ]}
              value={options.descending ? "desc" : "asc"}
              onChange={(value) =>
                setOptions((current) => ({
                  ...current,
                  descending: value === "desc",
                }))
              }
            />
          )}
          {CHECKS.filter(
            (check) => !check.textOnly || options.by === "text",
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
        label: "Lines to sort",
        placeholder: "Paste a list with one item on each line…",
        sample: SAMPLE,
      }}
      output={{
        label: "Sorted lines",
        value: result.text,
        placeholder: "The sorted list appears here",
        filename: "sorted.txt",
        controls: options.by === "random" && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setRound((current) => current + 1)}
            disabled={!result.lines}
          >
            <Shuffle aria-hidden="true" />
            Shuffle again
          </Button>
        ),
      }}
      summary={describeSort(result, options)}
    />
  );
};

export default SortLines;
