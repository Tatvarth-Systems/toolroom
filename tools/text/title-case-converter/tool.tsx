"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useDataSource } from "@/tools/data/_table/data-input";

import { splitLines } from "../_kit/lines";
import { TextTool } from "../_kit/text-tool";
import { lowercasedWords, toTitleCase, type TitleStyle } from "./logic";

const STYLES = [
  { value: "chicago", label: "Chicago" },
  { value: "apa", label: "APA" },
  { value: "ap", label: "AP" },
  { value: "mla", label: "MLA" },
] as const satisfies readonly { value: TitleStyle; label: string }[];

const SAMPLE = `a beginner's guide to investing in mutual funds through SIPs
how to write a cover letter that gets read: tips from recruiters
the rise and fall of the mughal empire
walking along the coast without a map`;

/** Title case converter with Chicago, APA, AP and MLA rules, and a side-by-side comparison of the four. */
const TitleCaseConverter = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [style, setStyle] = useState<TitleStyle>("chicago");
  const [keepCapitals, setKeepCapitals] = useState(true);

  const output = useMemo(
    () => toTitleCase(text, style, keepCapitals),
    [text, style, keepCapitals],
  );
  const minor = useMemo(() => lowercasedWords(text, style), [text, style]);
  const firstLine = splitLines(text).find((line) => line.trim()) ?? "";
  const styleName = STYLES.find((item) => item.value === style)?.label;

  return (
    <TextTool
      source={source}
      options={
        <>
          <SegmentedControl
            label="Style guide"
            options={STYLES}
            value={style}
            onChange={setStyle}
          />
          <Checkbox
            label="Keep words like GST and iPhone as written"
            checked={keepCapitals}
            onChange={(event) => setKeepCapitals(event.target.checked)}
          />
        </>
      }
      input={{
        label: "Headings, one per line",
        placeholder: "Type or paste a title or a list of headings…",
        sample: SAMPLE,
      }}
      output={{
        label: `${styleName} title case`,
        value: output,
        placeholder: "Your titles appear here",
        filename: "titles.txt",
      }}
      summary={
        minor.length
          ? `${styleName} keeps these in lower case mid-title: ${minor.join(", ")}`
          : undefined
      }
    >
      {firstLine && (
        <div className="space-y-2">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-muted">
            Your first heading in each style
          </h2>
          <dl className="divide-y divide-border rounded-lg border border-border">
            {STYLES.map((item) => {
              const title = toTitleCase(firstLine, item.value, keepCapitals);
              return (
                <div
                  key={item.value}
                  className="flex items-center gap-3 px-3 py-2 text-sm"
                >
                  <dt className="w-20 shrink-0 text-muted">{item.label}</dt>
                  <dd className="min-w-0 flex-1 break-words">{title}</dd>
                  <CopyButton value={title} variant="ghost" />
                </div>
              );
            })}
          </dl>
        </div>
      )}
    </TextTool>
  );
};

export default TitleCaseConverter;
