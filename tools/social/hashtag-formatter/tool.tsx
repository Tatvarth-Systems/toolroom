"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { FileSpreadsheet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { toCsv } from "@/lib/csv";
import { downloadText } from "@/lib/download";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { formatNumber, plural } from "@/tools/text/_kit/format";
import { ProseInput } from "@/tools/text/_kit/prose-input";
import { TextOutput } from "@/tools/text/_kit/text-output";

import { INSTAGRAM_TAGS } from "../_kit/platforms";
import { collectTags, makeTags, type TagCase, type Wanted } from "./logic";

type Mode = "make" | "collect";

const MODES = [
  { value: "make", label: "Make hashtags" },
  { value: "collect", label: "Pull out of posts" },
] as const satisfies readonly { value: Mode; label: string }[];

const CASES = [
  { value: "camel", label: "#EachWordBig" },
  { value: "lower", label: "#allsmall" },
  { value: "keep", label: "As typed" },
] as const satisfies readonly { value: TagCase; label: string }[];

const WANTED = [
  { value: "both", label: "Hashtags and mentions" },
  { value: "hashtags", label: "Hashtags" },
  { value: "mentions", label: "Mentions" },
] as const satisfies readonly { value: Wanted; label: string }[];

const JOINERS = [
  { value: " ", label: "In one line" },
  { value: "\n", label: "One per line" },
];

const SAMPLES: Record<Mode, string> = {
  make: `home baking
small business
#punefood, Pune Food
rock & roll
शुभ दिवाली`,
  collect: `Loved the stall by @rangoli.studio today! #HandmadeInIndia #Diwali
Back tomorrow with @clay_and_co and @rangoli.studio #diwali #PuneMarket
Questions? hello@shop.example or https://shop.example/#contact`,
};

/** Makes clean hashtags from words, or collects hashtags and mentions from posts. */
const HashtagFormatter = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [mode, setMode] = useState<Mode>("make");
  const [letterCase, setLetterCase] = useState<TagCase>("camel");
  const [wanted, setWanted] = useState<Wanted>("both");
  const [joiner, setJoiner] = useState(" ");

  const made = useMemo(() => makeTags(text, letterCase), [text, letterCase]);
  const found = useMemo(() => collectTags(text, wanted), [text, wanted]);
  const isMaking = mode === "make";
  const items = isMaking ? made.tags : found.map(({ value }) => value);
  const count = items.filter((item) => item.startsWith("#")).length;

  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="Job"
          options={MODES}
          value={mode}
          onChange={setMode}
        />
        {isMaking ? (
          <InlineSelect
            label="Letters"
            value={letterCase}
            options={CASES}
            onChange={setLetterCase}
          />
        ) : (
          <InlineSelect
            label="Find"
            value={wanted}
            options={WANTED}
            onChange={setWanted}
          />
        )}
        <InlineSelect
          label="Result"
          value={joiner}
          options={JOINERS}
          onChange={setJoiner}
        />
      </OptionBar>
      <div className="grid gap-4 lg:grid-cols-2">
        <ProseInput
          source={source}
          label={isMaking ? "Words, phrases or hashtags" : "Posts or captions"}
          placeholder={
            isMaking
              ? "One phrase per line, or separated by commas…"
              : "Paste one or many posts…"
          }
          sample={SAMPLES[mode]}
        />
        <TextOutput
          label={isMaking ? "Your hashtags" : "Found"}
          value={items.join(joiner)}
          placeholder={
            isMaking ? "#YourHashtags" : "Hashtags and mentions show up here"
          }
          filename={isMaking ? "hashtags.txt" : "hashtags-and-mentions.txt"}
        />
      </div>
      <StatusLine
        success={
          items.length
            ? `${plural(items.length, "tag")}${isMaking && made.repeats ? `, ${plural(made.repeats, "repeat")} left out` : ""}`
            : undefined
        }
      />
      {isMaking && (
        <ul className="space-y-1 text-sm text-muted">
          {count > INSTAGRAM_TAGS.hashtags && (
            <li>
              Instagram takes up to {INSTAGRAM_TAGS.hashtags} hashtags on a
              post, so pick the {INSTAGRAM_TAGS.hashtags} that fit best.
            </li>
          )}
          {made.digitsOnly.length > 0 && (
            <li>
              {made.digitsOnly.join(", ")}: hashtags made of digits only
              don&apos;t work everywhere. Add a word to be safe.
            </li>
          )}
        </ul>
      )}
      {!isMaking && found.length > 0 && (
        <div className="space-y-3">
          <div className="max-h-96 overflow-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">How often each tag was used</caption>
              <thead className="bg-surface-muted text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Tag</th>
                  <th className="px-3 py-2 text-right font-medium">Used</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {found.slice(0, 500).map(({ key, value, count: times }) => (
                  <tr key={key}>
                    <td className="px-3 py-1.5 wrap-anywhere">{value}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">
                      {formatNumber(times)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              downloadText(
                toCsv([
                  ["Tag", "Used"],
                  ...found.map(({ value, count: times }) => [
                    value,
                    String(times),
                  ]),
                ]),
                "tags.csv",
                "text/csv",
              )
            }
          >
            <FileSpreadsheet aria-hidden="true" />
            Download CSV
          </Button>
        </div>
      )}
    </div>
  );
};

export default HashtagFormatter;
