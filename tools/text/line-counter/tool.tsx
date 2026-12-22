"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { OptionBar } from "@/tools/data/_table/controls";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";

import { formatDecimal, formatNumber } from "../_kit/format";
import { StatGrid } from "../_kit/stat-grid";
import { lineStats, repeatedLines, type LineInfo } from "./logic";

const SAMPLE = `rahul@example.com
priya@example.com

Rahul@example.com
anita@example.com
priya@example.com
  
vikram@example.com`;

/** Repeated lines listed at most. */
const MAX_REPEATS = 100;

/** One line of the longest/shortest summary. */
const LineSummary = ({ label, info }: { label: string; info: LineInfo }) => (
  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-3 py-2 text-sm">
    <dt className="w-28 shrink-0 text-muted">{label}</dt>
    <dd className="min-w-0 flex-1">
      <span className="text-muted tabular-nums">
        Line {formatNumber(info.line)} · {formatNumber(info.length)} characters
      </span>
      <span className="mt-0.5 block truncate font-mono text-[13px]">
        {info.text}
      </span>
    </dd>
  </div>
);

/** Line counter: total, blank, unique and repeated lines, with the longest and shortest line. */
const LineCounter = () => {
  const source = useDataSource();
  const text = useDeferredValue(source.text);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [trim, setTrim] = useState(true);
  const options = useMemo(() => ({ ignoreCase, trim }), [ignoreCase, trim]);

  const stats = useMemo(() => lineStats(text, options), [text, options]);
  const repeats = useMemo(() => repeatedLines(text, options), [text, options]);

  const tiles = [
    { label: "Lines", value: formatNumber(stats.total) },
    { label: "With text", value: formatNumber(stats.filled) },
    { label: "Blank", value: formatNumber(stats.blank) },
    { label: "Unique", value: formatNumber(stats.unique) },
    { label: "Repeats", value: formatNumber(stats.repeated) },
    {
      label: "Average length",
      value: formatDecimal(stats.averageLength),
    },
  ];

  return (
    <div className="space-y-5">
      <OptionBar>
        <span className="text-sm text-muted">When finding repeats</span>
        <Checkbox
          label="Ignore capitals"
          checked={ignoreCase}
          onChange={(event) => setIgnoreCase(event.target.checked)}
        />
        <Checkbox
          label="Ignore spaces at the ends"
          checked={trim}
          onChange={(event) => setTrim(event.target.checked)}
        />
      </OptionBar>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <DataInput
          source={source}
          label="Text or list"
          accept="text/*,.txt,.csv,.tsv,.log,.md"
          placeholder="Paste a list, a log or any text"
          sample={SAMPLE}
        />
        <StatGrid tiles={tiles} className="content-start" />
      </div>

      {stats.longest && stats.shortest && (
        <dl className="divide-y divide-border rounded-lg border border-border">
          <LineSummary label="Longest line" info={stats.longest} />
          <LineSummary label="Shortest line" info={stats.shortest} />
        </dl>
      )}

      {repeats.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-muted">
            Lines that appear more than once
          </h2>
          <div className="max-h-96 overflow-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-surface-muted text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Line</th>
                  <th className="w-20 px-3 py-2 text-right font-medium">
                    Times
                  </th>
                  <th className="px-3 py-2 font-medium">On lines</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {repeats.slice(0, MAX_REPEATS).map((repeat) => (
                  <tr key={repeat.lines[0]}>
                    <td className="max-w-0 truncate px-3 py-1.5 font-mono text-[13px]">
                      {repeat.text}
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums">
                      {formatNumber(repeat.count)}
                    </td>
                    <td className="px-3 py-1.5 text-muted tabular-nums">
                      {repeat.lines.slice(0, 12).join(", ")}
                      {repeat.lines.length > 12 && " …"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default LineCounter;
