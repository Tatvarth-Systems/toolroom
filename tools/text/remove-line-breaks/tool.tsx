"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useDataSource } from "@/tools/data/_table/data-input";

import { plural } from "../_kit/format";
import { TextTool } from "../_kit/text-tool";
import {
  DEFAULT_BREAK_OPTIONS,
  removeLineBreaks,
  type BreakMode,
  type BreakOptions,
} from "./logic";

const MODES = [
  { value: "paragraphs", label: "Keep paragraphs" },
  { value: "all", label: "Join into one line" },
] as const satisfies readonly { value: BreakMode; label: string }[];

type CheckKey = Exclude<keyof BreakOptions, "mode">;

const CHECKS: readonly {
  key: CheckKey;
  label: string;
  paragraphsOnly?: boolean;
}[] = [
  { key: "fixHyphens", label: "Rejoin hyphenated words" },
  {
    key: "keepListItems",
    label: "Keep list items on their own line",
    paragraphsOnly: true,
  },
  {
    key: "guessParagraphs",
    label: "New line after each sentence end",
    paragraphsOnly: true,
  },
  { key: "tidySpaces", label: "Tidy spaces" },
  { key: "joinWithSpace", label: "Put a space where breaks were" },
];

const SAMPLE = `Copying text from a PDF often leaves a line
break at the end of every line, even in the
middle of a sentence. This tool joins the lines
back together and rejoins words that were bro-
ken across two lines.

Paragraphs separated by an empty line stay
apart. Lists keep one item per line:
• first item
• second item`;

/** Removes line breaks inside paragraphs, or everywhere, and repairs words split across lines. */
const RemoveLineBreaks = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<BreakOptions>(DEFAULT_BREAK_OPTIONS);
  const result = useMemo(
    () => removeLineBreaks(text, options),
    [text, options],
  );

  return (
    <TextTool
      source={source}
      options={
        <>
          <SegmentedControl
            label="Line breaks"
            options={MODES}
            value={options.mode}
            onChange={(mode) => setOptions((current) => ({ ...current, mode }))}
          />
          {CHECKS.filter(
            (check) => !check.paragraphsOnly || options.mode === "paragraphs",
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
        label: "Text with broken lines",
        placeholder: "Paste text copied from a PDF, an email or a website…",
        sample: SAMPLE,
      }}
      output={{
        label: "Joined text",
        value: result.text,
        placeholder: "The joined text appears here",
        filename: "joined-text.txt",
      }}
      summary={
        result.removed > 0
          ? `${plural(result.removed, "line break")} removed`
          : "No line breaks to remove"
      }
    />
  );
};

export default RemoveLineBreaks;
