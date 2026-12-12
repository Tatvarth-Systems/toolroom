"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Eraser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Stat } from "@/components/ui/stat";
import { Textarea } from "@/components/ui/textarea";

import { analyzeText, formatDuration, topKeywords } from "./logic";

const numberFormat = new Intl.NumberFormat("en-IN");

/** Word counter UI: live counts, reading time and top keywords for pasted text. */
const WordCounter = () => {
  const [text, setText] = useState("");
  // Keeps typing smooth on very long documents; stats catch up a frame later.
  const deferredText = useDeferredValue(text);
  const stats = useMemo(() => analyzeText(deferredText), [deferredText]);
  const keywords = useMemo(() => topKeywords(deferredText), [deferredText]);

  const tiles = [
    { label: "Words", value: numberFormat.format(stats.words) },
    { label: "Characters", value: numberFormat.format(stats.characters) },
    {
      label: "Characters (no spaces)",
      value: numberFormat.format(stats.charactersNoSpaces),
    },
    { label: "Sentences", value: numberFormat.format(stats.sentences) },
    { label: "Paragraphs", value: numberFormat.format(stats.paragraphs) },
    { label: "Reading time", value: formatDuration(stats.readingSeconds) },
    { label: "Speaking time", value: formatDuration(stats.speakingSeconds) },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="space-y-3">
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Start typing or paste your text here…"
          aria-label="Text to count"
          className="min-h-48 text-base lg:min-h-72"
          spellCheck
        />
        <div className="flex flex-wrap gap-2">
          <CopyButton value={text} label="Copy text" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setText("")}
            disabled={!text}
          >
            <Eraser aria-hidden="true" />
            Clear
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <dl className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          {tiles.map((tile) => (
            <Stat key={tile.label} label={tile.label} value={tile.value} />
          ))}
        </dl>
        {keywords.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-sans text-sm font-semibold tracking-normal text-muted">
              Top keywords
            </h3>
            <ul className="flex flex-wrap gap-1.5">
              {keywords.map(({ word, count }) => (
                <li
                  key={word}
                  className="rounded-full border border-border bg-surface-muted px-2.5 py-1 text-xs"
                >
                  {word}{" "}
                  <span className="font-mono text-muted tabular-nums">
                    {count}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default WordCounter;
