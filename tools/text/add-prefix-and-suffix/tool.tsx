"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { WholeNumberInput } from "@/tools/developer/_kit/whole-number-input";

import { plural } from "../_kit/format";
import { InlineText } from "../_kit/inline-text";
import { TextTool } from "../_kit/text-tool";
import {
  changeLines,
  DEFAULT_AFFIX_OPTIONS,
  type AffixOptions,
  type Numbering,
} from "./logic";

const MODES = [
  { value: "add", label: "Add" },
  { value: "remove", label: "Remove" },
] as const satisfies readonly { value: AffixOptions["mode"]; label: string }[];

const NUMBERING = [
  { value: "none", label: "None" },
  { value: "dot", label: "1. 2. 3." },
  { value: "paren", label: "1) 2) 3)" },
  { value: "brackets", label: "(1) (2) (3)" },
  { value: "hash", label: "#1 #2 #3" },
] as const satisfies readonly { value: Numbering; label: string }[];

const SAMPLE = `cotton-kurta-blue
silk-saree-red
linen-shirt-white

denim-jacket-black`;

/** Add text before and after every line, number lines, or remove prefixes, suffixes and list markers. */
const AddPrefixAndSuffix = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [options, setOptions] = useState<AffixOptions>(DEFAULT_AFFIX_OPTIONS);
  const result = useMemo(() => changeLines(text, options), [text, options]);
  const adding = options.mode === "add";

  /** Changes some options. */
  const update = (change: Partial<AffixOptions>) =>
    setOptions((current) => ({ ...current, ...change }));

  return (
    <TextTool
      source={source}
      list
      options={
        <>
          <SegmentedControl
            label="Mode"
            options={MODES}
            value={options.mode}
            onChange={(mode) => update({ mode })}
          />
          <InlineText
            label="Prefix"
            value={options.prefix}
            onChange={(prefix) => update({ prefix })}
            placeholder={adding ? "e.g. https://" : "Text to remove"}
            className="w-40"
            title="Type \t for a tab"
          />
          <InlineText
            label="Suffix"
            value={options.suffix}
            onChange={(suffix) => update({ suffix })}
            placeholder={adding ? "e.g. ," : "Text to remove"}
            className="w-32"
            title="Type \t for a tab"
          />
          {adding ? (
            <>
              <InlineSelect
                label="Numbering"
                value={options.numbering}
                options={NUMBERING}
                onChange={(numbering) => update({ numbering })}
              />
              {options.numbering !== "none" && (
                <>
                  <WholeNumberInput
                    label="Start at"
                    value={options.start}
                    min={0}
                    max={999_999}
                    onChange={(start) => update({ start })}
                  />
                  <Checkbox
                    label="Pad with zeros (01, 02)"
                    checked={options.pad}
                    onChange={(event) => update({ pad: event.target.checked })}
                  />
                </>
              )}
              <Checkbox
                label="Skip blank lines"
                checked={options.skipBlank}
                onChange={(event) =>
                  update({ skipBlank: event.target.checked })
                }
              />
            </>
          ) : (
            <Checkbox
              label="Remove bullets and list numbers"
              checked={options.stripMarkers}
              onChange={(event) =>
                update({ stripMarkers: event.target.checked })
              }
            />
          )}
        </>
      }
      input={{
        label: "Lines",
        placeholder: "Paste text or a list, one item per line…",
        sample: SAMPLE,
      }}
      output={{
        label: adding ? "With prefix and suffix" : "Cleaned lines",
        value: result.text,
        placeholder: "The changed lines appear here",
        filename: "lines.txt",
      }}
      summary={
        result.changed
          ? `${plural(result.changed, "line")} changed`
          : adding
            ? "Type a prefix or suffix, or pick a numbering style"
            : "Nothing to remove"
      }
    />
  );
};

export default AddPrefixAndSuffix;
