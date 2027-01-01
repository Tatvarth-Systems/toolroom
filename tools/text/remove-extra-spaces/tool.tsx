"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";

import { plural } from "../_kit/format";
import { TextTool } from "../_kit/text-tool";
import {
  DEFAULT_SPACE_OPTIONS,
  removeExtraSpaces,
  type BlankLines,
  type SpaceOptions,
} from "./logic";

const BLANK_LINES = [
  { value: "single", label: "At most one in a row" },
  { value: "remove", label: "Remove all" },
  { value: "keep", label: "Keep as they are" },
] as const satisfies readonly { value: BlankLines; label: string }[];

const CHECKS = [
  { key: "collapse", label: "Collapse repeated spaces and tabs" },
  { key: "trim", label: "Trim the ends of each line" },
  { key: "specialSpaces", label: "Make no-break spaces ordinary" },
  { key: "beforePunctuation", label: "Remove spaces before , . ! ?" },
] as const satisfies readonly {
  key: Exclude<keyof SpaceOptions, "blankLines">;
  label: string;
}[];

const SAMPLE = `   Dear  customer ,

Your   order  of  ₹ 2,499   has been   shipped .  


It  will  reach you   in   3 to 5   days.   `;

/** Removes double spaces, stray tabs, trailing spaces and extra blank lines. */
const RemoveExtraSpaces = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<SpaceOptions>(DEFAULT_SPACE_OPTIONS);
  const result = useMemo(
    () => removeExtraSpaces(text, options),
    [text, options],
  );

  return (
    <TextTool
      source={source}
      options={
        <>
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
          <InlineSelect
            label="Blank lines"
            value={options.blankLines}
            options={BLANK_LINES}
            onChange={(blankLines) =>
              setOptions((current) => ({ ...current, blankLines }))
            }
          />
        </>
      }
      input={{
        label: "Text with extra spaces",
        placeholder: "Paste text with double spaces, tabs or blank lines…",
        sample: SAMPLE,
      }}
      output={{
        label: "Clean text",
        value: result.text,
        placeholder: "The tidied text appears here",
        filename: "clean-text.txt",
      }}
      summary={
        result.removed > 0
          ? `${plural(result.removed, "extra character")} removed`
          : result.text !== text
            ? "Unusual spaces turned into plain ones"
            : "No extra spaces found"
      }
    />
  );
};

export default RemoveExtraSpaces;
