"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { WholeNumberInput } from "@/tools/developer/_kit/whole-number-input";

import { readEscapes } from "../_kit/escapes";
import { formatNumber, plural } from "../_kit/format";
import { InlineText } from "../_kit/inline-text";
import { TextTool } from "../_kit/text-tool";
import {
  DEFAULT_REPEAT_OPTIONS,
  MAX_RESULT,
  repeatText,
  type RepeatOptions,
} from "./logic";

const BY = [
  { value: "times", label: "Number of times" },
  { value: "length", label: "To a length" },
] as const satisfies readonly { value: RepeatOptions["by"]; label: string }[];

const SEPARATORS = [
  { value: "\n", label: "New line" },
  { value: " ", label: "Space" },
  { value: "", label: "Nothing" },
  { value: ", ", label: "Comma" },
  { value: "\n\n", label: "Blank line" },
  { value: "custom", label: "Custom" },
];

/** Repeat a word, a line or a block of text many times, or up to an exact number of characters. */
const TextRepeater = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<RepeatOptions>(DEFAULT_REPEAT_OPTIONS);
  const [separatorChoice, setSeparatorChoice] = useState("\n");
  const [customSeparator, setCustomSeparator] = useState(" | ");

  const separator =
    separatorChoice === "custom"
      ? readEscapes(customSeparator)
      : separatorChoice;
  const result = useMemo(
    () => repeatText(text, { ...options, separator }),
    [text, options, separator],
  );

  /** Changes some options. */
  const update = (change: Partial<RepeatOptions>) =>
    setOptions((current) => ({ ...current, ...change }));

  const summary = result.capped
    ? `Stopped early: this page makes up to ${formatNumber(MAX_RESULT)} plain characters at once, and fewer emoji`
    : `${plural(result.copies, "copy", "copies")}, ${plural(result.characters, "character")}`;

  return (
    <TextTool
      source={source}
      options={
        <>
          <SegmentedControl
            label="Repeat"
            options={BY}
            value={options.by}
            onChange={(by) => update({ by })}
          />
          {options.by === "times" ? (
            <WholeNumberInput
              key="times"
              label="Times"
              value={options.times}
              min={1}
              max={1_000_000}
              onChange={(times) => update({ times })}
            />
          ) : (
            <WholeNumberInput
              key="length"
              label="Characters"
              value={options.length}
              min={1}
              max={MAX_RESULT}
              onChange={(length) => update({ length })}
            />
          )}
          <InlineSelect
            label="Between copies"
            value={separatorChoice}
            options={SEPARATORS}
            onChange={setSeparatorChoice}
          />
          {separatorChoice === "custom" && (
            <InlineText
              label="Separator"
              value={customSeparator}
              onChange={setCustomSeparator}
              className="w-20"
              title="Type \n for a new line and \t for a tab"
            />
          )}
          <Checkbox
            label="Number each copy"
            checked={options.numbered}
            onChange={(event) => update({ numbered: event.target.checked })}
          />
        </>
      }
      input={{
        label: "Text to repeat",
        placeholder: "Type a word, a line or a paragraph to repeat…",
        sample: "Test 🙂 टेस्ट",
      }}
      output={{
        label: "Repeated text",
        value: result.text,
        placeholder: "The repeated text appears here",
        filename: "repeated.txt",
      }}
      summary={result.text ? summary : undefined}
    />
  );
};

export default TextRepeater;
