"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { WholeNumberInput } from "@/tools/developer/_kit/whole-number-input";

import { formatNumber, plural } from "../_kit/format";
import { ProseInput } from "../_kit/prose-input";
import { graphemes } from "../_kit/segment";
import { unitsOf } from "../../social/_kit/count";
import { textLimit } from "../../social/_kit/platforms";
import { LIMIT_PRESETS } from "../character-counter/logic";
import { countSms, SMS_LIMITS } from "../sms-character-counter/logic";
import {
  splitText,
  type PartLabel,
  type SplitBy,
  type SplitOptions,
} from "./logic";

const SPLIT_BY = [
  { value: "characters", label: "Characters" },
  { value: "words", label: "Words" },
  { value: "lines", label: "Lines" },
  { value: "sentences", label: "Sentences" },
] as const satisfies readonly { value: SplitBy; label: string }[];

/** Unit names for the size box. */
const UNITS: Record<SplitBy, string> = {
  characters: "Characters per part",
  words: "Words per part",
  lines: "Lines per part",
  sentences: "Sentences per part",
};

const FIT_IDS = [
  "x",
  "bluesky",
  "threads",
  "sms",
  "instagram",
  "linkedin",
] as const;
const FITS = [
  ...LIMIT_PRESETS.filter((preset) =>
    (FIT_IDS as readonly string[]).includes(preset.id),
  ).map((preset) => ({ value: preset.id, label: preset.label })),
  { value: "custom", label: "Custom length" },
];

/** Gives the limit and the way of counting for a place, and for an SMS also for its alphabet. */
const fitFor = (
  id: string,
  text: string,
  custom: number,
): Pick<SplitOptions, "size" | "measure"> => {
  if (id === "custom") return { size: custom };
  if (id !== "sms") {
    const { limit, count } = textLimit(id as Parameters<typeof textLimit>[0]);
    return { size: limit, measure: (part) => unitsOf(part, count) };
  }
  const { encoding } = countSms(text);
  return {
    size: SMS_LIMITS[encoding].single,
    measure: (part) =>
      graphemes(part).map((letter) => ({
        text: letter,
        cost: encoding === "gsm" ? countSms(letter).units : letter.length,
      })),
  };
};

const LABELS = [
  { value: "none", label: "No numbers" },
  { value: "end", label: "Text (1/3)" },
  { value: "start", label: "1/3 Text" },
  { value: "part", label: "Part 1 of 3: Text" },
] as const satisfies readonly { value: PartLabel; label: string }[];

/** Parts shown on the page; Copy all and Download include every part. */
const MAX_CARDS = 300;

const SAMPLE = `Five things we learned running a small online shop for a year. First, most customers read the delivery date before the price, so put it near the top of every product page. Second, photos taken in daylight on a plain sheet beat studio shots for handmade goods. Third, a short WhatsApp message after delivery brings more reviews than any email. Fourth, cash on delivery orders were returned three times as often as prepaid ones, so a small prepaid discount paid for itself. Fifth, the busiest week of the year was not Diwali but the week before it, when people order gifts to arrive in time.`;

/** Split long text into parts that fit a post, an SMS or any limit, numbered 1/3, 2/3 and so on. */
const TextSplitter = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [by, setBy] = useState<SplitBy>("characters");
  const [sizes, setSizes] = useState<Record<SplitBy, number>>({
    characters: 280,
    words: 250,
    lines: 20,
    sentences: 5,
  });
  const [fit, setFit] = useState("x");
  const [keepWords, setKeepWords] = useState(true);
  const [label, setLabel] = useState<PartLabel>("end");

  const options: SplitOptions = useMemo(
    () => ({
      by,
      keepWords,
      label,
      ...(by === "characters"
        ? fitFor(fit, text, sizes.characters)
        : { size: sizes[by] }),
    }),
    [by, sizes, fit, text, keepWords, label],
  );
  const parts = useMemo(() => splitText(text, options), [text, options]);
  const all = parts.map((part) => part.text).join("\n\n");
  const limit = by === "characters" ? options.size : undefined;

  /** Sets the size for the current way of splitting. */
  const setSize = (size: number) =>
    setSizes((current) => ({ ...current, [by]: size }));

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="Split by"
          value={by}
          options={SPLIT_BY}
          onChange={setBy}
        />
        {by === "characters" && (
          <InlineSelect
            label="Fit to"
            value={fit}
            options={FITS}
            onChange={setFit}
          />
        )}
        {(by !== "characters" || fit === "custom") && (
          <WholeNumberInput
            key={by}
            label={UNITS[by]}
            value={sizes[by]}
            min={1}
            max={1_000_000}
            onChange={setSize}
          />
        )}
        {by === "characters" && (
          <Checkbox
            label="Don't break words"
            checked={keepWords}
            onChange={(event) => setKeepWords(event.target.checked)}
          />
        )}
        <InlineSelect
          label="Number the parts"
          value={label}
          options={LABELS}
          onChange={setLabel}
        />
      </OptionBar>

      <ProseInput
        source={source}
        label="Long text"
        placeholder="Paste a long post, message, article or prompt to split…"
        sample={SAMPLE}
        boxClassName="min-h-40 lg:min-h-48"
      />

      <StatusLine
        success={
          parts.length
            ? `${plural(parts.length, "part")}${limit && label !== "none" && parts.length > 1 ? ", numbers included in each part's count" : ""}`
            : undefined
        }
      />

      {parts.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <CopyButton value={all} label="Copy all parts" variant="primary" />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => downloadText(all, "parts.txt", "text/plain")}
            >
              <Download aria-hidden="true" />
              Download all
            </Button>
          </div>
          <ol className="grid gap-3 md:grid-cols-2">
            {parts.slice(0, MAX_CARDS).map((part, index) => {
              const over = limit !== undefined && part.characters > limit;
              return (
                <li
                  key={index}
                  className="flex flex-col gap-2 rounded-lg border border-border p-3"
                >
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <span className="font-medium text-foreground">
                      Part {formatNumber(index + 1)}
                    </span>
                    <span
                      className={cn(
                        "tabular-nums",
                        over && "font-medium text-danger",
                      )}
                    >
                      {formatNumber(part.characters)}
                      {limit !== undefined && ` / ${formatNumber(limit)}`}{" "}
                      characters
                    </span>
                    <CopyButton
                      value={part.text}
                      label="Copy"
                      variant="ghost"
                      className="ml-auto"
                    />
                  </div>
                  <p className="text-sm break-words whitespace-pre-wrap">
                    {part.text}
                  </p>
                </li>
              );
            })}
          </ol>
          {parts.length > MAX_CARDS && (
            <p className="text-xs text-muted">
              Showing the first {formatNumber(MAX_CARDS)} of{" "}
              {formatNumber(parts.length)} parts. Copy all and Download all
              include every part.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default TextSplitter;
