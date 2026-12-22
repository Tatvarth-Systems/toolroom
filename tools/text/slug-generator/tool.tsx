"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";

import { plural } from "../_kit/format";
import { TextTool } from "../_kit/text-tool";
import {
  DEFAULT_SLUG_OPTIONS,
  makeSlugs,
  type SlugOptions,
  type SlugSeparator,
} from "./logic";

const SEPARATORS = [
  { value: "-", label: "Hyphens (my-page)" },
  { value: "_", label: "Underscores (my_page)" },
  { value: ".", label: "Dots (my.page)" },
] as const satisfies readonly { value: SlugSeparator; label: string }[];

const LETTERS = [
  { value: "english", label: "English letters" },
  { value: "original", label: "Keep original letters" },
] as const satisfies readonly {
  value: SlugOptions["letters"];
  label: string;
}[];

const LENGTHS = [
  { value: "0", label: "No limit" },
  { value: "30", label: "30 characters" },
  { value: "50", label: "50 characters" },
  { value: "60", label: "60 characters" },
  { value: "75", label: "75 characters" },
  { value: "100", label: "100 characters" },
];

type CheckKey = "lowercase" | "stopWords" | "unique";

const CHECKS: readonly { key: CheckKey; label: string }[] = [
  { key: "lowercase", label: "Lower case" },
  { key: "stopWords", label: "Leave out a, the, and, of…" },
  { key: "unique", label: "Number repeats (-2, -3)" },
];

const SAMPLE = `10 Easy Monsoon Recipes You'll Love
Café & Bakery Guide: Pune Edition
मुंबई में बारिश का मौसम
How to File Your GST Return Online
10 easy monsoon recipes you'll love!`;

/** Turn titles into clean URL slugs, one per line, with accents and Hindi written in English letters. */
const SlugGenerator = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<SlugOptions>(DEFAULT_SLUG_OPTIONS);
  const result = useMemo(() => makeSlugs(text, options), [text, options]);
  const count = result.slugs.filter(Boolean).length;

  /** Changes some options. */
  const update = (change: Partial<SlugOptions>) =>
    setOptions((current) => ({ ...current, ...change }));

  return (
    <TextTool
      source={source}
      list
      options={
        <>
          <InlineSelect
            label="Separate words with"
            value={options.separator}
            options={SEPARATORS}
            onChange={(separator) => update({ separator })}
          />
          <SegmentedControl
            label="Letters"
            options={LETTERS}
            value={options.letters}
            onChange={(letters) => update({ letters })}
          />
          <InlineSelect
            label="Longest"
            value={String(options.maxLength)}
            options={LENGTHS}
            onChange={(value) => update({ maxLength: Number(value) })}
          />
          {CHECKS.map(({ key, label }) => (
            <Checkbox
              key={key}
              label={label}
              checked={options[key]}
              onChange={(event) => update({ [key]: event.target.checked })}
            />
          ))}
        </>
      }
      input={{
        label: "Titles, one per line",
        placeholder:
          "Type a page title, or paste many titles with one on each line…",
        sample: SAMPLE,
      }}
      output={{
        label: "Slugs",
        value: result.slugs.join("\n"),
        placeholder: "Slugs appear here, one for each title",
        filename: "slugs.txt",
      }}
      summary={
        count
          ? `${plural(count, "slug")}${result.repeats ? `, ${plural(result.repeats, "repeat")} numbered` : ""}`
          : undefined
      }
    />
  );
};

export default SlugGenerator;
