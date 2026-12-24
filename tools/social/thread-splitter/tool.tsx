"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Check, Copy, Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadText } from "@/lib/download";
import { cn } from "@/lib/utils";
import {
  InlineSelect,
  OptionBar,
  StatusLine,
} from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { formatNumber, plural } from "@/tools/text/_kit/format";
import { ProseInput } from "@/tools/text/_kit/prose-input";
import type { PartLabel } from "@/tools/text/text-splitter/logic";

import { textLimit } from "../_kit/platforms";
import { PLACES, splitThread, type Place } from "./logic";

const PLACE_OPTIONS = PLACES.map((value) => ({
  value,
  label: textLimit(value).platform,
}));

const LABELS = [
  { value: "end", label: "At the end (1/5)" },
  { value: "start", label: "At the start 1/5" },
  { value: "none", label: "No numbers" },
] as const satisfies readonly { value: PartLabel; label: string }[];

/** Posts shown on the page; the download has all of them. */
const MAX_CARDS = 200;

const SAMPLE = `I ran a small bakery's Instagram for a year. Here is what worked, and what didn't.
---
The posts that sold the most were not the pretty ones. They were plain photos of the counter at 8 am with one line of text: what is fresh, what it costs and when we close. People saved them, sent them to family and came in the same day.

Reels brought new followers, but few of them lived nearby. We stopped chasing views and started adding the name of our street to every caption. Fewer people watched, and more of them walked in.

The biggest surprise was replies. Answering each comment within an hour did more for us than any posting schedule. Regulars began to answer questions for us, and new customers trusted them more than they would ever trust a shop.

If you only do three things: show today's stock, name your street and answer quickly. The rest can wait until you have a slow afternoon.`;

/** Splits a long text into a numbered thread for one platform. */
const ThreadSplitter = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [place, setPlace] = useState<Place>("x");
  const [label, setLabel] = useState<PartLabel>("end");
  const [copied, setCopied] = useState<ReadonlySet<string>>(new Set());

  const { limit } = textLimit(place);
  const posts = useMemo(
    () => splitThread(text, { place, label }),
    [text, place, label],
  );
  const all = posts.map((post) => post.text).join("\n\n---\n\n");

  /** Copies one post and remembers it, so that nobody loses their place. */
  const copy = async (post: string) => {
    await navigator.clipboard.writeText(post);
    setCopied((current) => new Set(current).add(post));
  };

  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="Platform"
          options={PLACE_OPTIONS}
          value={place}
          onChange={setPlace}
          className="max-w-full overflow-x-auto"
        />
        <InlineSelect
          label="Numbers"
          value={label}
          options={LABELS}
          onChange={setLabel}
        />
      </OptionBar>

      <ProseInput
        source={source}
        label="Your long text"
        placeholder="Paste a story, an announcement or an article. A line with --- starts a new post."
        sample={SAMPLE}
        boxClassName="min-h-48 lg:min-h-56"
      />

      <StatusLine
        success={
          posts.length
            ? `${plural(posts.length, "post")} of up to ${formatNumber(limit)} characters, counted the way ${textLimit(place).platform} counts`
            : undefined
        }
      />

      {posts.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton value={all} label="Copy all" />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => downloadText(all, "thread.txt", "text/plain")}
            >
              <Download aria-hidden="true" />
              Download
            </Button>
            {copied.size > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCopied(new Set())}
              >
                Reset ticks
              </Button>
            )}
          </div>
          <ol className="mx-auto max-w-2xl">
            {posts.slice(0, MAX_CARDS).map((post, index) => {
              const isCopied = copied.has(post.text);
              return (
                <li key={index} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium tabular-nums",
                        isCopied
                          ? "border-success bg-success-soft text-success"
                          : "border-border bg-surface",
                      )}
                    >
                      {isCopied ? (
                        <Check className="size-4" aria-label="Copied" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    {index < posts.length - 1 && (
                      <span
                        className="w-px flex-1 bg-border"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="mb-4 min-w-0 flex-1 space-y-2 rounded-lg border border-border bg-surface p-3">
                    <p className="text-[0.9375rem] leading-6 wrap-anywhere whitespace-pre-wrap">
                      {post.text}
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "text-xs text-muted tabular-nums",
                          post.characters > limit && "font-medium text-danger",
                        )}
                      >
                        {formatNumber(post.characters)} / {formatNumber(limit)}
                      </span>
                      <Button
                        variant={isCopied ? "ghost" : "secondary"}
                        size="sm"
                        onClick={() => void copy(post.text)}
                        aria-label={`Copy post ${index + 1}`}
                      >
                        <Copy aria-hidden="true" />
                        {isCopied ? "Copy again" : "Copy"}
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          {posts.length > MAX_CARDS && (
            <p className="text-center text-sm text-muted">
              Showing the first {MAX_CARDS} posts. Copy all and Download include
              the rest.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default ThreadSplitter;
