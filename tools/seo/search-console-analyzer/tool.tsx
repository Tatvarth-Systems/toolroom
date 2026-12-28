"use client";

import { useMemo, useState } from "react";
import { Download, Eraser, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextField } from "@/components/ui/text-field";
import { downloadText } from "@/lib/download";
import { writeCsv } from "@/tools/data/_table/csv";
import { DataGrid } from "@/tools/data/_table/data-grid";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { formatCount } from "@/tools/data/_table/format";
import { StatGrid } from "@/tools/text/_kit/stat-grid";

import {
  findChanges,
  findLowRates,
  findNearTop,
  findQuestions,
  splitBrand,
  suggestLeastSeen,
  sumEntries,
  type Entry,
  type Report,
} from "./logic";
import { readCsvReport, readFiles } from "./read-files";
import { SAMPLE_PAGES, SAMPLE_QUERIES } from "./sample";

type View = "near" | "low" | "questions" | "changes" | "all";

const ABOUT: Record<View, string> = {
  near: "Positions 4 to 20 with many impressions. Google already finds these fitting, so a better page or a few links to it can bring the most.",
  low: "On the first page, but clicked less than half as often as your other rows at a similar position. Look at the title and description first.",
  questions:
    "Searches that ask something. Answer them in one clear paragraph on the page, or write a page for them.",
  changes:
    "Clicks against the earlier period, losses first. Check whether the position fell or fewer people searched.",
  all: "Every row of the file.",
};

/** Writes a share as a percentage. */
const percent = (share: number): string => `${(share * 100).toFixed(1)}%`;

/** Rows of one view as a table. */
const tableOf = (
  view: View,
  entries: readonly Entry[],
  leastSeen: number,
  keyName: string,
): { headers: string[]; rows: string[][] } => {
  const base = [keyName, "Clicks", "Impressions", "CTR", "Position"];
  /** Writes the figures every view has. */
  const cells = ({ key, clicks, impressions, ctr, position }: Entry) => [
    key,
    String(clicks),
    String(impressions),
    percent(ctr),
    position.toFixed(1),
  ];
  if (view === "low")
    return {
      headers: [...base, "Usual CTR", "Clicks missed"],
      rows: findLowRates(entries, leastSeen).map((entry) => [
        ...cells(entry),
        percent(entry.usual),
        String(entry.missed),
      ]),
    };
  if (view === "changes")
    return {
      headers: [
        ...base,
        "Change in clicks",
        "Clicks before",
        "Position before",
      ],
      rows: findChanges(entries).map((entry) => [
        ...cells(entry),
        entry.change > 0 ? `+${entry.change}` : String(entry.change),
        String(entry.before?.clicks ?? ""),
        entry.before?.position.toFixed(1) ?? "",
      ]),
    };
  const rows =
    view === "near"
      ? findNearTop(entries, leastSeen)
      : view === "questions"
        ? findQuestions(entries)
        : entries;
  return { headers: base, rows: rows.map(cells) };
};

/** Turns an export of Google Search Console into lists of what to work on. */
const SearchConsoleAnalyzer = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [error, setError] = useState("");
  const [isSample, setIsSample] = useState(false);
  const [kind, setKind] = useState<"queries" | "pages">("queries");
  const [view, setView] = useState<View>("near");
  const [least, setLeast] = useState("");
  const [brand, setBrand] = useState("");

  /** Shows new reports, or says why there are none. */
  const accept = (next: Report[], sample = false) => {
    const useful = next.filter(
      (report) => report.kind === "queries" || report.kind === "pages",
    );
    if (!useful.length) {
      setError(
        "No list of searches or pages was found. Export the performance report from Search Console and open the ZIP file here.",
      );
      return;
    }
    setError("");
    setReports(next);
    setIsSample(sample);
    setKind(
      useful.some((report) => report.kind === "queries") ? "queries" : "pages",
    );
    setView("near");
    setLeast("");
    if (sample) setBrand("example kitchen");
    else if (isSample) setBrand("");
  };

  /** Reads the chosen files. */
  const open = async (files: File[]) => {
    try {
      accept(await readFiles(files));
    } catch {
      setError(
        "The file couldn't be read. Export it again as CSV and open it unchanged.",
      );
    }
  };

  const kinds = (["queries", "pages"] as const).filter((name) =>
    reports.some((report) => report.kind === name),
  );
  const entries = useMemo(
    () => reports.findLast((report) => report.kind === kind)?.entries ?? [],
    [reports, kind],
  );
  const suggested = useMemo(() => suggestLeastSeen(entries), [entries]);
  const leastSeen = Number(least) || suggested;
  const totals = useMemo(() => sumEntries(entries), [entries]);
  const days = reports.findLast((report) => report.kind === "dates");
  const site = days && sumEntries(days.entries);
  const split = kind === "queries" ? splitBrand(entries, brand) : undefined;
  const isCompared = entries.some(({ before }) => before);
  const views: { value: View; label: string }[] = [
    { value: "near", label: "Close to the top" },
    { value: "low", label: "Seen, not clicked" },
    ...(kind === "queries"
      ? [{ value: "questions" as const, label: "Questions" }]
      : []),
    ...(isCompared ? [{ value: "changes" as const, label: "Changes" }] : []),
    { value: "all", label: "All" },
  ];
  const table = useMemo(
    () =>
      tableOf(view, entries, leastSeen, kind === "queries" ? "Search" : "Page"),
    [view, entries, leastSeen, kind],
  );

  if (!reports.length)
    return (
      <div className="space-y-4">
        <FileDrop
          accept=".zip,.csv,.xlsx"
          multiple
          onFiles={(files) => void open(files)}
          title="Drop the export from Search Console here"
          hint="The ZIP as it comes, single CSV files or the Excel file"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            accept(
              [
                ...readCsvReport(SAMPLE_QUERIES),
                ...readCsvReport(SAMPLE_PAGES),
              ],
              true,
            )
          }
        >
          <Sparkles aria-hidden="true" />
          Try it with a sample
        </Button>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
      </div>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        {kinds.length > 1 && (
          <SegmentedControl
            label="List"
            options={kinds.map((value) => ({
              value,
              label: value === "queries" ? "Searches" : "Pages",
            }))}
            value={kind}
            onChange={(next) => {
              setKind(next);
              setView("near");
              setLeast("");
            }}
          />
        )}
        {isSample && (
          <p className="text-sm text-muted">These are made-up figures.</p>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={() => setReports([])}
        >
          <Eraser aria-hidden="true" />
          Open another file
        </Button>
      </div>
      <div className="space-y-2">
        <StatGrid
          className="sm:grid-cols-4"
          tiles={[
            {
              label: "Clicks",
              value: formatCount((site ?? totals).clicks),
            },
            {
              label: "Impressions",
              value: formatCount((site ?? totals).impressions),
            },
            { label: "Click rate", value: percent((site ?? totals).ctr) },
            {
              label: "Average position",
              value: (site ?? totals).position.toFixed(1),
            },
          ]}
        />
        <p className="text-xs text-muted">
          {site
            ? `Whole site. The ${formatCount(entries.length)} rows in this list stand for ${formatCount(totals.clicks)} of the clicks.`
            : `Sum of the ${formatCount(entries.length)} rows in this list, not of the whole site. Google exports at most 1,000.`}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField
          label="Leave out rows seen less often than"
          value={least}
          placeholder={String(suggested)}
          onChange={setLeast}
          hint={`Impressions. We suggest ${formatCount(suggested)} for this file.`}
        />
        {kind === "queries" && (
          <TextField
            label="Your brand"
            hint="Optional. Several names with commas between them."
            value={brand}
            onChange={setBrand}
          />
        )}
      </div>
      {split && (
        <p className="text-sm">
          <strong className="font-medium">
            {percent(totals.clicks ? split.brand.clicks / totals.clicks : 0)}
          </strong>{" "}
          of these clicks come from people who already searched for your brand (
          {formatCount(split.brand.clicks)}). {formatCount(split.other.clicks)}{" "}
          come from other searches.
        </p>
      )}
      <section aria-label="Findings" className="space-y-3">
        <SegmentedControl
          label="Show"
          options={views}
          value={view}
          onChange={setView}
          className="max-w-full flex-wrap"
        />
        <p className="text-sm text-muted">{ABOUT[view]}</p>
        {table.rows.length ? (
          <>
            <DataGrid
              headers={table.headers}
              rows={table.rows}
              caption={views.find(({ value }) => value === view)?.label ?? ""}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                downloadText(
                  writeCsv([table.headers, ...table.rows]),
                  `search-console-${view}.csv`,
                  "text/csv",
                )
              }
            >
              <Download aria-hidden="true" />
              {formatCount(table.rows.length)}{" "}
              {table.rows.length === 1 ? "row" : "rows"} as CSV
            </Button>
          </>
        ) : (
          <p className="rounded-lg border border-border px-4 py-3 text-sm">
            {view === "low"
              ? "Nothing stands out. This needs at least six rows at a similar position, so a small file often shows none."
              : "Nothing here. Try a smaller number of impressions."}
          </p>
        )}
      </section>
    </div>
  );
};

export default SearchConsoleAnalyzer;
