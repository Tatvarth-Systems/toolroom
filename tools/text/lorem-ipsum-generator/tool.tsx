"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useHydrated } from "@/lib/use-hydrated";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { randomIndex } from "@/tools/developer/_kit/random";
import { WholeNumberInput } from "@/tools/developer/_kit/whole-number-input";

import { formatNumber, plural } from "../_kit/format";
import { countGraphemes } from "../_kit/segment";
import { TextOutput } from "../_kit/text-output";
import {
  DEFAULT_LOREM_OPTIONS,
  generateLorem,
  MAX_COUNT,
  type LoremFormat,
  type LoremLanguage,
  type LoremOptions,
  type LoremUnit,
  type ParagraphLength,
} from "./logic";

const UNITS = [
  { value: "paragraphs", label: "Paragraphs" },
  { value: "sentences", label: "Sentences" },
  { value: "words", label: "Words" },
  { value: "items", label: "List items" },
] as const satisfies readonly { value: LoremUnit; label: string }[];

const LANGUAGES = [
  { value: "latin", label: "Lorem ipsum" },
  { value: "hindi", label: "Hindi (देवनागरी)" },
] as const satisfies readonly { value: LoremLanguage; label: string }[];

const FORMATS = [
  { value: "plain", label: "Plain text" },
  { value: "html", label: "HTML" },
  { value: "markdown", label: "Markdown" },
] as const satisfies readonly { value: LoremFormat; label: string }[];

const LENGTHS = [
  { value: "short", label: "Short" },
  { value: "medium", label: "Medium" },
  { value: "long", label: "Long" },
] as const satisfies readonly { value: ParagraphLength; label: string }[];

const EXTENSIONS: Record<LoremFormat, string> = {
  plain: "txt",
  html: "html",
  markdown: "md",
};

/** Generate lorem ipsum or Hindi placeholder text as paragraphs, sentences, words or list items. */
const LoremIpsumGenerator = () => {
  const hydrated = useHydrated();
  const [options, setOptions] = useState<LoremOptions>(DEFAULT_LOREM_OPTIONS);
  const [round, setRound] = useState(0);

  const text = useMemo(() => {
    // Listing the round makes New text draw fresh words.
    void round;
    // Random text is made only in the browser, so the server and the page agree.
    return hydrated ? generateLorem(options, randomIndex) : "";
  }, [hydrated, options, round]);

  /** Changes some options. */
  const update = (change: Partial<LoremOptions>) =>
    setOptions((current) => ({ ...current, ...change }));

  const words = text
    ? text
        .replace(/<[^>]+>/g, " ")
        .trim()
        .split(/\s+/).length
    : 0;

  return (
    <div className="space-y-4">
      <OptionBar>
        <WholeNumberInput
          key={options.unit}
          label="How many"
          value={options.count}
          min={1}
          max={MAX_COUNT[options.unit]}
          onChange={(count) => update({ count })}
        />
        <InlineSelect
          label="Of"
          value={options.unit}
          options={UNITS}
          onChange={(unit) =>
            update({ unit, count: Math.min(options.count, MAX_COUNT[unit]) })
          }
        />
        <SegmentedControl
          label="Language"
          options={LANGUAGES}
          value={options.language}
          onChange={(language) => update({ language })}
        />
        <InlineSelect
          label="Format"
          value={options.format}
          options={FORMATS}
          onChange={(format) => update({ format })}
        />
        {options.unit === "paragraphs" && (
          <InlineSelect
            label="Paragraph length"
            value={options.length}
            options={LENGTHS}
            onChange={(length) => update({ length })}
          />
        )}
        {options.language === "latin" && (
          <Checkbox
            label="Start with “Lorem ipsum dolor sit amet”"
            checked={options.classicStart}
            onChange={(event) => update({ classicStart: event.target.checked })}
          />
        )}
      </OptionBar>

      <TextOutput
        label="Placeholder text"
        value={text}
        placeholder="Generating…"
        filename={`placeholder.${EXTENSIONS[options.format]}`}
        mono={options.format !== "plain"}
        controls={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setRound((current) => current + 1)}
          >
            <RefreshCw aria-hidden="true" />
            New text
          </Button>
        }
      />

      <StatusLine
        success={
          text
            ? `${plural(words, "word")}, ${formatNumber(countGraphemes(text))} characters`
            : undefined
        }
      />
    </div>
  );
};

export default LoremIpsumGenerator;
