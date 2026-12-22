"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { WholeNumberInput } from "@/tools/developer/_kit/whole-number-input";

import { formatNumber, plural } from "../_kit/format";
import { splitLines } from "../_kit/lines";
import { TextTool } from "../_kit/text-tool";
import { DEFAULT_WRAP_OPTIONS, wrapText, type WrapOptions } from "./logic";

const WIDTHS = [
  { value: "72", label: "72 (email, commit messages)" },
  { value: "80", label: "80 (code, terminals)" },
  { value: "100", label: "100" },
  { value: "50", label: "50 (narrow columns)" },
  { value: "custom", label: "Custom width" },
];

const SAMPLE = `Hi Priya,

Thanks for sending the draft so quickly. I've gone through it and have a few small notes before we share it with the client on Monday.

> Can you check whether the delivery dates in section 3 still match the latest plan from the warehouse team?

- The dates in section 3 are right, but the table in section 4 still shows last month's numbers.
- Please add the new contact number for the Pune office at the end.

Regards,
Arjun`;

/** Wrap text at a fixed number of characters per line, for plain-text email, commit messages and code comments. */
const TextWrapper = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<WrapOptions>(DEFAULT_WRAP_OPTIONS);
  const [preset, setPreset] = useState("72");
  const result = useMemo(() => wrapText(text, options), [text, options]);

  /** Changes some options. */
  const update = (change: Partial<WrapOptions>) =>
    setOptions((current) => ({ ...current, ...change }));

  return (
    <TextTool
      source={source}
      options={
        <>
          <InlineSelect
            label="Line width"
            value={preset}
            options={WIDTHS}
            onChange={(value) => {
              setPreset(value);
              if (value !== "custom") update({ width: Number(value) });
            }}
          />
          {preset === "custom" && (
            <WholeNumberInput
              label="Characters"
              value={options.width}
              min={10}
              max={1000}
              onChange={(width) => update({ width })}
            />
          )}
          <Checkbox
            label="Re-flow paragraphs"
            checked={options.reflow}
            onChange={(event) => update({ reflow: event.target.checked })}
          />
          <Checkbox
            label="Cut words longer than a line"
            checked={options.breakLongWords}
            onChange={(event) =>
              update({ breakLongWords: event.target.checked })
            }
          />
        </>
      }
      input={{
        label: "Text to wrap",
        placeholder: "Paste an email, a commit message or any text…",
        sample: SAMPLE,
      }}
      output={{
        label: `Wrapped at ${formatNumber(options.width)} characters`,
        value: result.text,
        placeholder: "The wrapped text appears here",
        filename: "wrapped.txt",
        mono: true,
      }}
      summary={
        result.longLines
          ? `${plural(result.longLines, "line")} still longer than ${formatNumber(options.width)}: a single word or link that doesn't fit`
          : `${plural(splitLines(result.text).length, "line")}, none longer than ${formatNumber(options.width)} characters`
      }
    />
  );
};

export default TextWrapper;
