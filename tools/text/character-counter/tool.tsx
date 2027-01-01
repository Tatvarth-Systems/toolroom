"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { WholeNumberInput } from "@/tools/developer/_kit/whole-number-input";

import { formatNumber, plural } from "../_kit/format";
import { MarkedText } from "../_kit/marked-text";
import { ProseInput } from "../_kit/prose-input";
import { StatGrid } from "../_kit/stat-grid";
import {
  characterStats,
  checkLimit,
  LIMIT_PRESETS,
  lineLengths,
  splitAtLimit,
} from "./logic";

type LimitId = (typeof LIMIT_PRESETS)[number]["id"] | "none" | "custom";

const LIMIT_OPTIONS: readonly { value: LimitId; label: string }[] = [
  { value: "none", label: "No limit" },
  ...LIMIT_PRESETS.map((preset) => ({
    value: preset.id,
    label: preset.label,
  })),
  { value: "custom", label: "My own limit" },
];

const SAMPLE = `Free character counter: see characters, words and bytes as you type 🚀
Check titles, captions and ad copy against each platform's limit before you post.`;

/** Lines listed at most in the per-line table. */
const MAX_LINES = 500;

/** Character counter with platform limits, a per-line check and a breakdown by kind of character. */
const CharacterCounter = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [limitId, setLimitId] = useState<LimitId>("none");
  const [customLimit, setCustomLimit] = useState(100);
  const [perLine, setPerLine] = useState(false);

  const stats = useMemo(() => characterStats(text), [text]);
  const limit =
    limitId === "custom"
      ? customLimit
      : LIMIT_PRESETS.find((preset) => preset.id === limitId)?.limit;
  const check = limit ? checkLimit(stats.characters, limit) : null;
  const split = useMemo(
    () =>
      limit && stats.characters > limit ? splitAtLimit(text, limit) : null,
    [text, limit, stats.characters],
  );
  const lines = useMemo(
    () => (perLine ? lineLengths(text) : []),
    [text, perLine],
  );

  const tiles = [
    { label: "Characters", value: formatNumber(stats.characters) },
    { label: "Without spaces", value: formatNumber(stats.noSpaces) },
    { label: "Words", value: formatNumber(stats.words) },
    { label: "Lines", value: formatNumber(stats.lines) },
    { label: "Letters", value: formatNumber(stats.letters) },
    { label: "Digits", value: formatNumber(stats.digits) },
    { label: "Spaces and breaks", value: formatNumber(stats.spaces) },
    { label: "Punctuation, symbols", value: formatNumber(stats.punctuation) },
    { label: "Emoji", value: formatNumber(stats.emoji) },
    { label: "Bytes (UTF-8)", value: formatNumber(stats.utf8Bytes) },
    { label: "JavaScript length", value: formatNumber(stats.utf16Units) },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="space-y-3">
          <ProseInput
            source={source}
            label="Text to count"
            placeholder="Type or paste your text…"
            sample={SAMPLE}
          />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <InlineSelect
              label="Limit"
              value={limitId}
              options={LIMIT_OPTIONS}
              onChange={setLimitId}
            />
            {limitId === "custom" && (
              <WholeNumberInput
                label="Characters"
                value={customLimit}
                min={1}
                max={1_000_000}
                onChange={setCustomLimit}
              />
            )}
            <Checkbox
              label="Check each line"
              checked={perLine}
              onChange={(event) => setPerLine(event.target.checked)}
            />
            <CopyButton
              value={source.text}
              label="Copy text"
              className="ml-auto"
            />
          </div>
        </div>

        <div className="space-y-3">
          {check && (
            <div
              role="status"
              className={cn(
                "rounded-lg border px-4 py-3",
                check.over
                  ? "border-danger/40 bg-danger-soft"
                  : "border-border bg-surface",
              )}
            >
              <p className="font-display text-2xl font-semibold tabular-nums">
                {formatNumber(check.count)}
                <span className="text-base font-normal text-muted">
                  {" "}
                  / {formatNumber(check.limit)}
                </span>
              </p>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted"
                aria-hidden="true"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-[width]",
                    check.over
                      ? "bg-danger"
                      : check.percent > 90
                        ? "bg-warning"
                        : "bg-success",
                  )}
                  style={{ width: `${check.percent}%` }}
                />
              </div>
              <p className="mt-2 text-sm">
                {check.over ? (
                  <span className="font-medium text-danger">
                    {plural(check.over, "character")} over the limit
                  </span>
                ) : (
                  <span className="text-muted">
                    {plural(check.remaining, "character")} left
                  </span>
                )}
              </p>
            </div>
          )}
          <StatGrid tiles={tiles} />
        </div>
      </div>

      {split && (
        <div className="space-y-2">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-muted">
            Where the limit cuts your text
          </h2>
          <MarkedText
            label="Text with the part past the limit marked"
            parts={[
              { text: split.fits },
              {
                text: split.overflow,
                tone: "danger",
                title: "Past the limit",
              },
            ]}
          />
        </div>
      )}

      {perLine && lines.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Characters on each line</caption>
            <thead className="bg-surface-muted text-muted">
              <tr>
                <th className="w-16 px-3 py-2 font-medium">Line</th>
                <th className="px-3 py-2 font-medium">Text</th>
                <th className="w-28 px-3 py-2 text-right font-medium">
                  Characters
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lines.slice(0, MAX_LINES).map((row) => {
                const over = limit !== undefined && row.characters > limit;
                return (
                  <tr key={row.line} className={cn(over && "bg-danger-soft")}>
                    <td className="px-3 py-1.5 text-muted tabular-nums">
                      {row.line}
                    </td>
                    <td className="max-w-0 truncate px-3 py-1.5">
                      {row.text || <span className="text-muted">(blank)</span>}
                    </td>
                    <td
                      className={cn(
                        "px-3 py-1.5 text-right tabular-nums",
                        over && "font-medium text-danger",
                      )}
                    >
                      {formatNumber(row.characters)}
                      {over &&
                        limit &&
                        ` (+${formatNumber(row.characters - limit)})`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {lines.length > MAX_LINES && (
            <p className="border-t border-border px-3 py-2 text-xs text-muted">
              Showing the first {formatNumber(MAX_LINES)} of{" "}
              {formatNumber(lines.length)} lines.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default CharacterCounter;
