"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";

import { formatNumber, plural } from "../_kit/format";
import { TextOutput } from "../_kit/text-output";
import {
  compareLists,
  DEFAULT_COMPARE_OPTIONS,
  type CompareOptions,
  type ItemSeparator,
  type ListComparison,
} from "./logic";

const SEPARATORS = [
  { value: "lines", label: "New lines" },
  { value: "commas", label: "Commas or new lines" },
  { value: "any", label: "Commas, semicolons, tabs or lines" },
] as const satisfies readonly { value: ItemSeparator; label: string }[];

type View = "onlyA" | "onlyB" | "both" | "all";

const VIEWS: readonly { value: View; label: string; file: string }[] = [
  { value: "onlyA", label: "Only in A", file: "only-in-list-a.txt" },
  { value: "onlyB", label: "Only in B", file: "only-in-list-b.txt" },
  { value: "both", label: "In both", file: "in-both-lists.txt" },
  { value: "all", label: "All, no repeats", file: "all-items.txt" },
];

type CheckKey = "ignoreCase" | "trim" | "sort";

const CHECKS: readonly { key: CheckKey; label: string }[] = [
  { key: "ignoreCase", label: "Ignore case" },
  { key: "trim", label: "Ignore spaces around items" },
  { key: "sort", label: "Sort results A to Z" },
];

const SAMPLE_A = `INV-1041
INV-1042
INV-1043
INV-1044
INV-1045
INV-1046`;

const SAMPLE_B = `INV-1042
INV-1044
INV-1045
INV-1047
inv-1041`;

/** Describes one list's size, mentioning repeats it contained. */
const listSize = (name: string, size: number, repeats: number): string =>
  `List ${name}: ${plural(size, "item")}${repeats ? ` (${plural(repeats, "repeat")} ignored)` : ""}`;

/** Compare two lists to find what is only in one, in both, or in either. */
const CompareTwoLists = () => {
  const sourceA = useDataSource();
  const sourceB = useDataSource();
  const textA = useDeferredValue(sourceA.text);
  const textB = useDeferredValue(sourceB.text);
  const [options, setOptions] = useState<CompareOptions>(
    DEFAULT_COMPARE_OPTIONS,
  );
  const [view, setView] = useState<View>("onlyA");

  const result: ListComparison = useMemo(
    () => compareLists(textA, textB, options),
    [textA, textB, options],
  );
  const output = result[view].join("\n");
  const chosen = VIEWS.find((item) => item.value === view)!;

  /** Puts list A in place of list B and the other way round. */
  const swap = () => {
    const a = sourceA.text;
    sourceA.setText(sourceB.text);
    sourceB.setText(a);
  };

  const hasInput = Boolean(sourceA.text || sourceB.text);

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="Items separated by"
          value={options.separator}
          options={SEPARATORS}
          onChange={(separator) =>
            setOptions((current) => ({ ...current, separator }))
          }
        />
        {CHECKS.map(({ key, label }) => (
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
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={sourceA}
          label="List A"
          accept="text/*,.txt,.csv,.tsv,.md,.log"
          placeholder="Paste the first list, one item per line…"
          sample={SAMPLE_A}
          compact
        />
        <DataInput
          source={sourceB}
          label="List B"
          accept="text/*,.txt,.csv,.tsv,.md,.log"
          placeholder="Paste the second list…"
          sample={SAMPLE_B}
          compact
          controls={
            <Button
              variant="ghost"
              size="sm"
              onClick={swap}
              disabled={!hasInput}
            >
              <ArrowLeftRight aria-hidden="true" />
              Swap lists
            </Button>
          }
        />
      </div>

      <SegmentedControl
        label="Show"
        options={VIEWS.map((item) => ({
          value: item.value,
          label: `${item.label} (${formatNumber(result[item.value].length)})`,
        }))}
        value={view}
        onChange={setView}
      />

      <TextOutput
        label={chosen.label}
        value={output}
        placeholder={
          hasInput ? "No items here" : "Paste two lists to compare them"
        }
        filename={chosen.file}
        mono
      />

      <StatusLine
        success={
          hasInput
            ? `${listSize("A", result.sizeA, result.repeatsA)}. ${listSize("B", result.sizeB, result.repeatsB)}. ${plural(result.both.length, "item")} in both.`
            : undefined
        }
      />
    </div>
  );
};

export default CompareTwoLists;
