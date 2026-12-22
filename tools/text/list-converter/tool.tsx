"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";

import { readEscapes, writeEscapes } from "../_kit/escapes";
import { plural } from "../_kit/format";
import { InlineText } from "../_kit/inline-text";
import type { ItemSeparator } from "../_kit/items";
import { TextTool } from "../_kit/text-tool";
import {
  convertList,
  DEFAULT_LIST_OPTIONS,
  LIST_PRESETS,
  presetFor,
  type Brackets,
  type ListOptions,
  type Quote,
} from "./logic";

const INPUTS = [
  { value: "auto", label: "Lines, or commas if on one line" },
  { value: "lines", label: "Lines only" },
  { value: "commas", label: "Commas and lines" },
  { value: "any", label: "Commas, semicolons, tabs and lines" },
] as const satisfies readonly { value: ItemSeparator; label: string }[];

const QUOTES = [
  { value: "none", label: "None" },
  { value: "single", label: "'single'" },
  { value: "double", label: '"double"' },
  { value: "backtick", label: "`backtick`" },
] as const satisfies readonly { value: Quote; label: string }[];

const BRACKETS = [
  { value: "none", label: "None" },
  { value: "round", label: "( )" },
  { value: "square", label: "[ ]" },
  { value: "curly", label: "{ }" },
] as const satisfies readonly { value: Brackets; label: string }[];

const PRESETS = [
  ...LIST_PRESETS.map((preset) => ({
    value: preset.id as string,
    label: preset.label,
  })),
  { value: "custom", label: "Custom" },
];

type CheckKey = "bareNumbers" | "trim" | "unique" | "sort";

const CHECKS: readonly { key: CheckKey; label: string }[] = [
  { key: "bareNumbers", label: "No quotes on numbers" },
  { key: "trim", label: "Trim spaces" },
  { key: "unique", label: "Remove duplicates" },
  { key: "sort", label: "Sort A to Z" },
];

const SAMPLE = `MH-1042
MH-1043
KA-2210
DL-0071
MH-1042
TN-3318`;

/** The options as the page holds them: the separator as typed, with \n and \t written out. */
type FormState = Omit<ListOptions, "separator"> & { separatorText: string };

/** Convert a list between a column, a comma-separated line, an SQL IN list, a JSON array and more. */
const ListConverter = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [form, setForm] = useState<FormState>(() => {
    const { separator, ...rest } = DEFAULT_LIST_OPTIONS;
    return { ...rest, separatorText: writeEscapes(separator) };
  });
  const options: ListOptions = useMemo(() => {
    const { separatorText, ...rest } = form;
    return { ...rest, separator: readEscapes(separatorText) };
  }, [form]);
  const result = useMemo(() => convertList(text, options), [text, options]);

  /** Changes some options. */
  const update = (change: Partial<FormState>) =>
    setForm((current) => ({ ...current, ...change }));

  return (
    <TextTool
      source={source}
      list
      options={
        <>
          <InlineSelect
            label="Read items from"
            value={form.input}
            options={INPUTS}
            onChange={(input) => update({ input })}
          />
          <InlineSelect
            label="Write as"
            value={presetFor(options) ?? "custom"}
            options={PRESETS}
            onChange={(id) => {
              const preset = LIST_PRESETS.find((item) => item.id === id);
              if (!preset) return;
              const { separator, ...format } = preset.format;
              update({ ...format, separatorText: writeEscapes(separator) });
            }}
          />
          <InlineText
            label="Separator"
            value={form.separatorText}
            onChange={(separatorText) => update({ separatorText })}
            className="w-20"
            title="Type \n for a new line and \t for a tab"
          />
          <InlineSelect
            label="Quotes"
            value={form.quote}
            options={QUOTES}
            onChange={(quote) => update({ quote })}
          />
          <InlineSelect
            label="Brackets"
            value={form.brackets}
            options={BRACKETS}
            onChange={(brackets) => update({ brackets })}
          />
          {CHECKS.filter(
            (check) => check.key !== "bareNumbers" || form.quote !== "none",
          ).map(({ key, label }) => (
            <Checkbox
              key={key}
              label={label}
              checked={form[key]}
              onChange={(event) => update({ [key]: event.target.checked })}
            />
          ))}
        </>
      }
      input={{
        label: "Your list",
        placeholder:
          "Paste a column from a spreadsheet, or a comma-separated list…",
        sample: SAMPLE,
      }}
      output={{
        label: "Converted list",
        value: result.text,
        placeholder: "The converted list appears here",
        filename: "list.txt",
      }}
      summary={
        result.count
          ? `${plural(result.count, "item")}${result.duplicatesRemoved ? `, ${plural(result.duplicatesRemoved, "duplicate")} removed` : ""}`
          : "No items found"
      }
    />
  );
};

export default ListConverter;
