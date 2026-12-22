"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { useDataSource } from "@/tools/data/_table/data-input";

import { formatNumber } from "../_kit/format";
import { TextTool } from "../_kit/text-tool";
import {
  cleanUpText,
  DEFAULT_CLEANER_OPTIONS,
  type CleanChange,
  type CleanerOptions,
  type CleanStep,
} from "./logic";

const STEPS: readonly {
  step: CleanStep;
  label: string;
  /** What was done, for one change and for several. */
  done: readonly [string, string];
}[] = [
  {
    step: "invisible",
    label: "Remove invisible characters",
    done: ["invisible character removed", "invisible characters removed"],
  },
  {
    step: "spaces",
    label: "Make special spaces ordinary",
    done: ["special space made ordinary", "special spaces made ordinary"],
  },
  {
    step: "punctuation",
    label: "Straighten quotes and dashes",
    done: ["quote or dash straightened", "quotes and dashes straightened"],
  },
  {
    step: "markdown",
    label: "Remove Markdown (**, #, `)",
    done: ["Markdown mark removed", "Markdown marks removed"],
  },
  {
    step: "emoji",
    label: "Remove emoji",
    done: ["emoji removed", "emoji removed"],
  },
  {
    step: "accents",
    label: "Remove accents (é → e)",
    done: ["accented letter made plain", "accented letters made plain"],
  },
  {
    step: "nonAscii",
    label: "Keep only plain ASCII",
    done: ["non-ASCII character removed", "non-ASCII characters removed"],
  },
  {
    step: "tidy",
    label: "Tidy spaces and blank lines",
    done: ["extra space removed", "extra spaces removed"],
  },
];

const SAMPLE = `## Quick summary\u200b

Here\u2019s the **short version** \u2014 the launch moves to \u201cnext Monday\u201d.\u00a0\u00a0Teams should:

* update the *timeline*
* tell customers 🚀


Thanks\u2026`;

/** Describes what the cleaner changed, leaving out steps that found nothing. */
const describeChanges = (changes: readonly CleanChange[]): string => {
  const parts = changes
    .filter((change) => change.count > 0)
    .map((change) => {
      const done = STEPS.find((item) => item.step === change.step)?.done;
      return `${formatNumber(change.count)} ${done?.[change.count === 1 ? 0 : 1]}`;
    });
  return parts.length
    ? `Done: ${parts.join(", ")}.`
    : "Nothing needed cleaning.";
};

/** Text cleaner: removes invisible characters, curly quotes, Markdown, emoji and other clutter in one pass. */
const TextCleaner = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<CleanerOptions>(
    DEFAULT_CLEANER_OPTIONS,
  );
  const result = useMemo(() => cleanUpText(text, options), [text, options]);

  return (
    <TextTool
      source={source}
      options={
        <fieldset className="grid w-full gap-x-5 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
          <legend className="sr-only">Cleaning steps</legend>
          {STEPS.map(({ step, label }) => (
            <Checkbox
              key={step}
              label={label}
              checked={options[step]}
              onChange={(event) => {
                const { checked } = event.target;
                setOptions((current) => ({ ...current, [step]: checked }));
              }}
            />
          ))}
        </fieldset>
      }
      input={{
        label: "Messy text",
        placeholder: "Paste text from a website, a PDF, Word or an AI chat…",
        sample: SAMPLE,
      }}
      output={{
        label: "Clean text",
        value: result.text,
        placeholder: "The cleaned text appears here",
        filename: "clean-text.txt",
      }}
      summary={describeChanges(result.changes)}
    >
      {options.nonAscii && (
        <p className="text-sm text-muted">
          Keep only plain ASCII also removes ₹, € and every letter outside
          English, including Hindi and other Indian scripts.
        </p>
      )}
    </TextTool>
  );
};

export default TextCleaner;
