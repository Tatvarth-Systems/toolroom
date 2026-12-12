"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";

import { Textarea } from "@/components/ui/textarea";
import { analyzeText, formatDuration } from "@/tools/text/word-counter/logic";

const SAMPLE =
  "ToolRoom is counting this text right here, inside your browser. Edit it or paste a paragraph of your own and watch the numbers change as you type.";

const numberFormat = new Intl.NumberFormat("en-IN");

/** A pocket Word Counter for the home page: the real tool's logic, live on a short sample. */
export const WordCountDemo = () => {
  const id = useId();
  const [text, setText] = useState(SAMPLE);
  const deferredText = useDeferredValue(text);
  const stats = useMemo(() => analyzeText(deferredText), [deferredText]);

  const cells = [
    { label: "Words", value: numberFormat.format(stats.words) },
    { label: "Characters", value: numberFormat.format(stats.characters) },
    { label: "Sentences", value: numberFormat.format(stats.sentences) },
    { label: "Reading", value: formatDuration(stats.readingSeconds) },
  ];

  return (
    <div className="space-y-3 p-4">
      <label htmlFor={id} className="block text-xs font-medium text-muted">
        Try it: type or paste anything
      </label>
      <Textarea
        id={id}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="min-h-28 resize-none text-[0.9375rem]"
        spellCheck={false}
      />
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="flex flex-col-reverse bg-surface-muted px-3 py-2.5"
          >
            <dt className="text-[11px] text-muted">{cell.label}</dt>
            <dd className="font-display text-xl font-semibold tabular-nums">
              {cell.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};
