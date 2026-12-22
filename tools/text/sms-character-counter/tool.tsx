"use client";

import { useDeferredValue, useMemo } from "react";
import { Wand2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { useDataSource } from "@/tools/data/_table/data-input";

import { formatNumber, plural } from "../_kit/format";
import { MarkedText } from "../_kit/marked-text";
import { ProseInput } from "../_kit/prose-input";
import { StatGrid } from "../_kit/stat-grid";
import { countSms, smsParts, toGsm } from "./logic";

const SAMPLE =
  "Hi Priya, your order #4821 of ₹1,499 is out for delivery today – track it at example.in/t/4821. Reply STOP to opt out.";

/** Shows a character so that a space or line break is still visible in a list. */
const visible = (character: string): string =>
  ({
    " ": "space",
    "\u00A0": "no-break space",
    "\n": "line break",
    "\t": "tab",
  })[character] ?? character;

/** SMS character counter: GSM-7 or Unicode, segments used, and the characters that cost extra. */
const SmsCharacterCounter = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const count = useMemo(() => countSms(text), [text]);
  const parts = useMemo(
    () =>
      count.nonGsm.length || count.extended
        ? smsParts(text, count.encoding)
        : [],
    [text, count.nonGsm.length, count.extended, count.encoding],
  );
  const fixable = count.nonGsm.some((item) => item.replacement !== undefined);
  const unicode = count.encoding === "unicode";

  const tiles = [
    { label: "SMS segments", value: formatNumber(count.segments) },
    { label: "Characters used", value: formatNumber(count.units) },
    { label: "Left in this segment", value: formatNumber(count.remaining) },
    { label: "Per segment", value: formatNumber(count.perSegment) },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="space-y-3">
          <ProseInput
            source={source}
            label="Message"
            placeholder="Type or paste your SMS…"
            sample={SAMPLE}
            boxClassName="min-h-40 lg:min-h-56"
          />
          <CopyButton value={source.text} label="Copy message" />
        </div>

        <div className="space-y-3">
          <div
            role="status"
            className="rounded-lg border border-border px-4 py-3"
          >
            <p className="text-sm text-muted">Sent as</p>
            <p className="mt-1 flex flex-wrap items-center gap-2 font-display text-xl font-semibold">
              {unicode ? "Unicode (UCS-2)" : "GSM-7 (plain text)"}
              <Badge tone={unicode ? "warning" : "success"}>
                {unicode ? "70 per SMS" : "160 per SMS"}
              </Badge>
            </p>
            {count.segments > 1 && (
              <p className="mt-2 text-sm text-muted">
                Long messages are sent in parts of {count.perSegment}; the rest
                of each part links them together.
              </p>
            )}
          </div>
          <StatGrid tiles={tiles} />
        </div>
      </div>

      {unicode && (
        <div className="space-y-3 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3">
          <p className="text-sm">
            <span className="font-medium">
              {plural(
                count.nonGsm.reduce((sum, item) => sum + item.count, 0),
                "character",
              )}{" "}
              switch this message to Unicode
            </span>
            , which fits 70 characters per SMS instead of 160.
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {count.nonGsm.slice(0, 40).map((item) => (
              <li
                key={item.character}
                className="rounded-md border border-border bg-surface px-2 py-1 text-sm"
              >
                <span className="font-mono">{visible(item.character)}</span>
                {item.replacement !== undefined && (
                  <span className="text-muted">
                    {" "}
                    →{" "}
                    <span className="font-mono">
                      {visible(item.replacement)}
                    </span>
                  </span>
                )}
                <span className="ml-1.5 text-xs text-muted tabular-nums">
                  ×{item.count}
                </span>
              </li>
            ))}
          </ul>
          {fixable && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => source.setText(toGsm(source.text))}
            >
              <Wand2 aria-hidden="true" />
              Replace with plain characters
            </Button>
          )}
        </div>
      )}

      {parts.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-muted">
            {unicode
              ? "Characters that force Unicode are marked in red"
              : "Characters that take two places are marked"}
          </h2>
          <MarkedText
            label="Message with costly characters marked"
            parts={parts}
          />
        </div>
      )}
    </div>
  );
};

export default SmsCharacterCounter;
