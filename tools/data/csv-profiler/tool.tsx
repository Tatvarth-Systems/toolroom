"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Stat } from "@/components/ui/stat";
import { downloadText } from "@/lib/download";

import {
  InlineSelect,
  INPUT_DELIMITER_OPTIONS,
  OptionBar,
} from "../_table/controls";
import { parseCsv, writeCsv, type Delimiter } from "../_table/csv";
import { DataGrid } from "../_table/data-grid";
import { DataInput, useDataSource } from "../_table/data-input";
import type { DateOrder } from "../_table/dates";
import { formatCount } from "../_table/format";
import { SALES_CSV } from "../_table/samples";
import { toTable } from "../_table/table";
import {
  profileRows,
  profileTable,
  type ColumnProfile,
  type NumberSummary,
  type ProfileType,
} from "./logic";

const TYPE_LABELS: Record<ProfileType, string> = {
  number: "Number",
  "mostly-numbers": "Mostly numbers",
  date: "Date",
  boolean: "Yes / no",
  text: "Text",
  empty: "Empty",
};

const number = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

/** Formats a statistic for display, with Indian digit grouping. */
const show = (value: number) => number.format(value);

/** A histogram of a numeric column: one hue, thin rounded bars, each with a hover readout. */
const Histogram = ({
  summary,
  name,
}: {
  summary: NumberSummary;
  name: string;
}) => {
  const width = 240;
  const height = 56;
  const slot = width / summary.histogram.length;
  const bar = Math.min(24, slot - 2);
  const peak = Math.max(...summary.histogram.map((bin) => bin.count));
  return (
    <figure className="space-y-1">
      <svg
        viewBox={`0 0 ${width} ${height + 1}`}
        className="h-14 w-full"
        role="img"
        aria-label={`Distribution of ${name}`}
      >
        <line
          x1={0}
          x2={width}
          y1={height + 0.5}
          y2={height + 0.5}
          stroke="var(--border-strong)"
          strokeWidth={1}
        />
        {summary.histogram.map((bin, index) => {
          const barHeight = bin.count
            ? Math.max(2, (bin.count / peak) * (height - 4))
            : 0;
          const x = index * slot + (slot - bar) / 2;
          const y = height - barHeight;
          const radius = Math.min(4, barHeight, bar / 2);
          return (
            <g key={index}>
              <title>{`${show(bin.from)} to ${show(bin.to)}: ${formatCount(bin.count)} ${bin.count === 1 ? "row" : "rows"}`}</title>
              <rect
                x={index * slot}
                y={0}
                width={slot}
                height={height}
                fill="transparent"
              />
              {barHeight > 0 && (
                <path
                  d={`M${x},${height} V${y + radius} Q${x},${y} ${x + radius},${y} H${x + bar - radius} Q${x + bar},${y} ${x + bar},${y + radius} V${height} Z`}
                  fill="var(--chart-2)"
                />
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="flex justify-between text-xs text-muted tabular-nums">
        <span>{show(summary.min)}</span>
        <span>{show(summary.max)}</span>
      </figcaption>
    </figure>
  );
};

/** The most common values, each with a thin bar showing its share of filled rows. */
const TopValues = ({ profile }: { profile: ColumnProfile }) => (
  <ul
    className="space-y-1.5"
    aria-label={`Most common values in ${profile.name}`}
  >
    {profile.top.slice(0, 5).map((entry) => (
      <li key={entry.value} className="space-y-0.5">
        <div className="flex justify-between gap-2 text-xs">
          <span className="truncate" title={entry.value}>
            {entry.value}
          </span>
          <span className="shrink-0 text-muted tabular-nums">
            {formatCount(entry.count)}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-chart-2"
            style={{ width: `${(entry.count / profile.filled) * 100}%` }}
          />
        </div>
      </li>
    ))}
  </ul>
);

/** One column's profile as a card. */
const ColumnCard = ({
  profile,
  rows,
}: {
  profile: ColumnProfile;
  rows: number;
}) => {
  const numbers = profile.numbers;
  const filledShare = rows ? profile.filled / rows : 0;
  // Common values only say something when values repeat; for IDs and daily dates they are noise.
  const repeats =
    profile.top.length > 0 && profile.unique < profile.filled * 0.5;
  const facts: [string, string][] = [
    [
      "Filled",
      `${formatCount(profile.filled)} (${Math.round(filledShare * 100)}%)`,
    ],
    ["Distinct", formatCount(profile.unique)],
  ];
  if (numbers) {
    facts.push(
      ["Sum", show(numbers.sum)],
      ["Mean", show(numbers.mean)],
      ["Median", show(numbers.median)],
      ["Std dev", show(numbers.stdDev)],
    );
  } else if (profile.dates) {
    facts.push(["Earliest", profile.dates.min], ["Latest", profile.dates.max]);
  } else if (profile.filled) {
    facts.push([
      "Length",
      profile.shortest === profile.longest
        ? String(profile.longest)
        : `${profile.shortest}–${profile.longest}`,
    ]);
  }

  return (
    <article className="space-y-3 rounded-lg border border-border bg-surface p-4">
      <header className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 truncate font-medium" title={profile.name}>
          {profile.name || "(no name)"}
        </h3>
        <span className="shrink-0 rounded bg-surface-muted px-1.5 py-0.5 text-xs text-muted">
          {TYPE_LABELS[profile.type]}
        </span>
      </header>
      <div className="h-1 rounded-full bg-surface-muted" aria-hidden="true">
        <div
          className="h-full rounded-full bg-success"
          style={{ width: `${filledShare * 100}%` }}
        />
      </div>
      <dl className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-x-6 gap-y-1 text-sm">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-2">
            <dt className="text-muted">{label}</dt>
            <dd className="truncate tabular-nums" title={value}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {numbers && numbers.max > numbers.min ? (
        <Histogram summary={numbers} name={profile.name} />
      ) : (
        repeats && <TopValues profile={profile} />
      )}
      {profile.notes.length > 0 && (
        <ul className="space-y-1 border-t border-border pt-2 text-xs text-muted">
          {profile.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </article>
  );
};

/** CSV profiler: summarises every column of a file with types, fill rates, statistics and notes. */
const CsvProfiler = () => {
  const source = useDataSource();
  const [delimiter, setDelimiter] = useState<Delimiter | "auto">("auto");
  const [hasHeader, setHasHeader] = useState(true);
  const [dateOrder, setDateOrder] = useState<DateOrder>("dmy");
  const [view, setView] = useState<"cards" | "table">("cards");

  const text = useDeferredValue(source.text);
  const profile = useMemo(() => {
    if (!text.trim()) return null;
    const table = toTable(parseCsv(text, { delimiter }).rows, hasHeader);
    return table.headers.length ? profileTable(table, dateOrder) : null;
  }, [text, delimiter, hasHeader, dateOrder]);
  const reportRows = useMemo(() => profile && profileRows(profile), [profile]);

  return (
    <div className="space-y-4">
      <DataInput
        source={source}
        label="CSV to profile"
        accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
        placeholder="Paste CSV or drop a file to see what every column holds"
        sample={SALES_CSV}
        compact
        controls={
          <InlineSelect
            label="Separator"
            value={delimiter}
            options={INPUT_DELIMITER_OPTIONS}
            onChange={setDelimiter}
          />
        }
      />
      <OptionBar>
        <Checkbox
          label="First row is headers"
          checked={hasHeader}
          onChange={(event) => setHasHeader(event.target.checked)}
        />
        <InlineSelect
          label="Dates like 03/04"
          value={dateOrder}
          options={[
            { value: "dmy", label: "Day first (3 April)" },
            { value: "mdy", label: "Month first (March 4)" },
          ]}
          onChange={setDateOrder}
        />
        {profile && (
          <>
            <SegmentedControl
              label="View"
              value={view}
              options={[
                { value: "cards", label: "Cards" },
                { value: "table", label: "Table" },
              ]}
              onChange={setView}
            />
            <Button
              variant="secondary"
              size="sm"
              className="ml-auto"
              onClick={() =>
                reportRows &&
                downloadText(
                  writeCsv(reportRows),
                  `${(source.file?.name ?? "data").replace(/\.[^.]+$/, "")}-profile.csv`,
                  "text/csv",
                )
              }
            >
              <Download aria-hidden="true" />
              Download profile
            </Button>
          </>
        )}
      </OptionBar>

      {profile && (
        <>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Rows" value={formatCount(profile.rows)} />
            <Stat label="Columns" value={formatCount(profile.columns)} />
            <Stat
              label="Empty cells"
              value={`${profile.rows * profile.columns ? Math.round((profile.emptyCells / (profile.rows * profile.columns)) * 1000) / 10 : 0}%`}
            />
            <Stat
              label="Duplicate rows"
              value={formatCount(profile.duplicateRows)}
            />
          </dl>
          {view === "cards" ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {profile.profiles.map((column, index) => (
                <ColumnCard
                  key={`${index}-${column.name}`}
                  profile={column}
                  rows={profile.rows}
                />
              ))}
            </div>
          ) : (
            reportRows && (
              <DataGrid
                headers={reportRows[0]}
                rows={reportRows.slice(1)}
                height={420}
                caption={`${formatCount(profile.columns)} columns profiled`}
              />
            )
          )}
        </>
      )}
    </div>
  );
};

export default CsvProfiler;
