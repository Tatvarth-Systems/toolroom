"use client";

import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob, downloadText } from "@/lib/download";

import { columnKey, ColumnPicker } from "../_table/column-picker";
import {
  InlineSelect,
  INPUT_DELIMITER_OPTIONS,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import { parseCsv, type Delimiter } from "../_table/csv";
import { DataGrid } from "../_table/data-grid";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount } from "../_table/format";
import { SALES_CSV } from "../_table/samples";
import { toTable } from "../_table/table";
import { Chart, THEMES, type ChartTheme } from "./chart";
import {
  buildChartData,
  chartRows,
  MAX_POINTS,
  MAX_SCATTER_SERIES,
  MAX_SERIES,
  suggestChart,
  type ChartAggregate,
  type ChartKind,
  type ChartSort,
} from "./logic";

const KIND_OPTIONS = [
  { value: "column", label: "Column" },
  { value: "bar", label: "Bar" },
  { value: "line", label: "Line" },
  { value: "pie", label: "Pie" },
  { value: "scatter", label: "Scatter" },
] as const satisfies readonly { value: ChartKind; label: string }[];

const AGGREGATE_OPTIONS = [
  { value: "sum", label: "Sum" },
  { value: "average", label: "Average" },
  { value: "count", label: "Count rows" },
  { value: "none", label: "Each row as is" },
] as const satisfies readonly { value: ChartAggregate; label: string }[];

const SORT_OPTIONS = [
  { value: "auto", label: "Automatic" },
  { value: "data", label: "As in the file" },
  { value: "label", label: "By label" },
  { value: "value-desc", label: "Largest first" },
  { value: "value-asc", label: "Smallest first" },
] as const satisfies readonly { value: ChartSort | "auto"; label: string }[];

const TOP_OPTIONS = [
  { value: "all", label: "All" },
  { value: "5", label: "Top 5" },
  { value: "8", label: "Top 8" },
  { value: "10", label: "Top 10" },
  { value: "20", label: "Top 20" },
] as const;

const PIE_SLICES = 8;

/** Follows the site's light or dark theme, which is a class on <html>. */
const useDark = () =>
  useSyncExternalStore(
    (notify) => {
      const observer = new MutationObserver(notify);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
      return () => observer.disconnect();
    },
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );

/** Swaps every colour of one chart theme for the matching colour of another in SVG markup. */
const retheme = (markup: string, from: ChartTheme, to: ChartTheme) => {
  const pairs = new Map<string, string>();
  (Object.keys(from) as (keyof ChartTheme)[]).forEach((key) => {
    const a = from[key];
    const b = to[key];
    if (typeof a === "string" && typeof b === "string") pairs.set(a, b);
    else if (Array.isArray(a) && Array.isArray(b))
      a.forEach((color, index) => pairs.set(color, b[index]));
  });
  const pattern = new RegExp([...pairs.keys()].join("|"), "g");
  return markup.replace(pattern, (match) => pairs.get(match) ?? match);
};

/** CSV chart maker: draws column, bar, line, pie and scatter charts from a CSV and exports them as PNG or SVG. */
const CsvChartMaker = () => {
  const source = useDataSource();
  const [delimiter, setDelimiter] = useState<Delimiter | "auto">("auto");
  const [kind, setKind] = useState<ChartKind>("column");
  const [aggregate, setAggregate] = useState<ChartAggregate>("sum");
  const [sort, setSort] = useState<ChartSort | "auto">("auto");
  const [top, setTop] = useState<(typeof TOP_OPTIONS)[number]["value"]>("all");
  const [title, setTitle] = useState("");
  const [xLabel, setXLabel] = useState("");
  const [yLabel, setYLabel] = useState("");
  const [view, setView] = useState<"chart" | "table">("chart");
  const [imageTheme, setImageTheme] = useState<"light" | "dark">("light");
  const [width, setWidth] = useState(640);
  const frameRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dark = useDark();
  const theme = THEMES[dark ? "dark" : "light"];

  // Draws at the real width so text keeps its size on phones.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(280, Math.round(entry.contentRect.width))),
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const text = useDeferredValue(source.text);
  const table = useMemo(
    () =>
      text.trim() ? toTable(parseCsv(text, { delimiter }).rows, true) : null,
    [text, delimiter],
  );
  const key = columnKey(table?.headers);
  const suggested = useMemo(() => table && suggestChart(table), [table]);
  const [fields, setFields] = useState<{
    key: string;
    x: number;
    ys: number[];
  } | null>(null);
  const chosen = useMemo(
    () =>
      fields && fields.key === key
        ? fields
        : suggested && { key, ...suggested },
    [fields, key, suggested],
  );

  const resolvedSort: ChartSort =
    sort === "auto" ? (kind === "line" ? "data" : "value-desc") : sort;
  const limit = top === "all" ? null : Number(top);
  const data = useMemo(() => {
    if (!table || !chosen) return null;
    return buildChartData(table, {
      kind,
      x: chosen.x,
      ys: chosen.ys,
      aggregate: kind === "pie" && aggregate === "none" ? "sum" : aggregate,
      sort: resolvedSort,
      top: kind === "pie" ? Math.min(limit ?? PIE_SLICES, PIE_SLICES) : limit,
    });
  }, [table, chosen, kind, aggregate, resolvedSort, limit]);
  const rows = useMemo(() => data && chartRows(data), [data]);

  const headers = table?.headers ?? [];
  const columnOptions = headers.map((header, index) => ({
    value: String(index),
    label: header || `Column ${index + 1}`,
  }));
  const empty =
    !data ||
    (data.kind === "scatter"
      ? data.series.every((series) => !series.points.length)
      : !data.categories.length ||
        data.series.every((series) =>
          series.values.every((value) => value === null),
        ));
  const maxSeries =
    kind === "scatter" ? MAX_SCATTER_SERIES : kind === "pie" ? 1 : MAX_SERIES;
  const fileBase =
    (title || source.file?.name || "chart")
      .replace(/\.[^.]+$/, "")
      .replace(/[^\w-]+/g, "-")
      .replace(/^-|-$/g, "") || "chart";

  /** Returns the chart as standalone SVG markup in the chosen image theme. */
  const svgMarkup = () => {
    const svg = svgRef.current;
    if (!svg) return null;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.querySelectorAll("[data-hover]").forEach((node) => node.remove());
    clone.removeAttribute("tabindex");
    clone.removeAttribute("class");
    const markup = new XMLSerializer().serializeToString(clone);
    return {
      markup: retheme(markup, theme, THEMES[imageTheme]),
      width: svg.width.baseVal.value,
      height: svg.height.baseVal.value,
    };
  };
  /** Saves the chart as an SVG file. */
  const saveSvg = () => {
    const svg = svgMarkup();
    if (svg)
      downloadText(
        `<?xml version="1.0" encoding="UTF-8"?>\n${svg.markup}`,
        `${fileBase}.svg`,
        "image/svg+xml",
      );
  };
  /** Saves the chart as a PNG at twice the screen size, drawn from a data: URL so it fits the page's security rules. */
  const savePng = () => {
    const svg = svgMarkup();
    if (!svg) return;
    const image = new Image();
    image.onload = () => {
      const scale = 2;
      const canvas = document.createElement("canvas");
      canvas.width = svg.width * scale;
      canvas.height = svg.height * scale;
      const context = canvas.getContext("2d");
      if (!context) return;
      context.scale(scale, scale);
      context.drawImage(image, 0, 0);
      canvas.toBlob(
        (blob) => blob && downloadBlob(blob, `${fileBase}.png`),
        "image/png",
      );
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.markup)}`;
  };

  const notes: string[] = [];
  if (data && data.skipped)
    notes.push(
      `${formatCount(data.skipped)} ${data.skipped === 1 ? "cell isn't a number and was" : "cells aren't numbers and were"} left out`,
    );
  if (data?.kind === "category" && data.folded) {
    notes.push(
      aggregate === "sum" || aggregate === "count" || !chosen?.ys.length
        ? `${formatCount(data.folded)} groups are combined as Other`
        : `${formatCount(data.folded)} more ${aggregate === "none" ? "rows" : "groups"} aren't shown`,
    );
  }
  if (data?.kind === "scatter" && data.cut)
    notes.push(
      `Only the first ${formatCount(MAX_POINTS)} points of each series are drawn`,
    );
  if (kind === "pie" && data?.kind === "category") {
    const empty = (data.series[0]?.values ?? []).filter(
      (value) => value !== null && value <= 0,
    ).length;
    if (empty)
      notes.push(
        `${formatCount(empty)} ${empty === 1 ? "group with zero or less has" : "groups with zero or less have"} no slice`,
      );
  }
  if (
    chosen &&
    chosen.ys.length > maxSeries &&
    kind !== "column" &&
    kind !== "bar" &&
    kind !== "line"
  ) {
    notes.push(
      kind === "pie"
        ? "A pie shows one value column; the first one is used"
        : `Scatter plots show up to ${MAX_SCATTER_SERIES} value columns`,
    );
  }

  return (
    <div className="space-y-4">
      <DataInput
        source={source}
        label="CSV data"
        accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
        placeholder="Paste CSV with a header row, or drop a file"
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

      {table && chosen && (
        <div className="space-y-4 rounded-lg border border-border p-4">
          <div className="overflow-x-auto">
            <SegmentedControl
              label="Chart type"
              value={kind}
              options={KIND_OPTIONS}
              onChange={setKind}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <InlineSelect
              label={
                kind === "scatter"
                  ? "X axis"
                  : kind === "pie"
                    ? "Slices from"
                    : "Labels from"
              }
              value={String(chosen.x)}
              options={columnOptions}
              onChange={(value) =>
                setFields({ ...chosen, key, x: Number(value) })
              }
            />
            {kind !== "scatter" && (
              <InlineSelect
                label="Combine rows"
                value={aggregate}
                options={AGGREGATE_OPTIONS}
                onChange={setAggregate}
              />
            )}
          </div>
          {!(kind !== "scatter" && aggregate === "count") && (
            <ColumnPicker
              label={
                kind === "scatter"
                  ? "Y axis"
                  : kind === "pie"
                    ? "Slice size"
                    : "Values"
              }
              headers={headers}
              selected={chosen.ys}
              onChange={(ys) => setFields({ ...chosen, key, ys })}
              noneLabel={
                kind === "scatter" ? "Choose a number column" : "Count rows"
              }
            />
          )}
          {kind !== "scatter" && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <InlineSelect
                label="Order"
                value={sort}
                options={SORT_OPTIONS}
                onChange={setSort}
              />
              <InlineSelect
                label="Show"
                value={top}
                options={TOP_OPTIONS}
                onChange={setTop}
              />
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                label: "Title",
                value: title,
                set: setTitle,
                placeholder: "Sales by city",
              },
              {
                label: "X axis title",
                value: xLabel,
                set: setXLabel,
                placeholder: "Optional",
              },
              {
                label: "Y axis title",
                value: yLabel,
                set: setYLabel,
                placeholder: "Optional",
              },
            ].map((field) => (
              <label key={field.label} className="space-y-1 text-sm">
                <span className="text-muted">{field.label}</span>
                <Input
                  value={field.value}
                  onChange={(event) => field.set(event.target.value)}
                  placeholder={field.placeholder}
                  className="h-9"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {notes.length > 0 && <StatusLine success={notes.join(" · ")} />}

      <div ref={frameRef} className={table ? "space-y-3" : "hidden"}>
        {data && !empty && (
          <>
            <OptionBar>
              <SegmentedControl
                label="View"
                value={view}
                options={[
                  { value: "chart", label: "Chart" },
                  { value: "table", label: "Table" },
                ]}
                onChange={setView}
              />
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <InlineSelect
                  label="Image"
                  value={imageTheme}
                  options={[
                    { value: "light", label: "Light" },
                    { value: "dark", label: "Dark" },
                  ]}
                  onChange={setImageTheme}
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={savePng}
                  disabled={view !== "chart"}
                >
                  <Download aria-hidden="true" />
                  PNG
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={saveSvg}
                  disabled={view !== "chart"}
                >
                  <Download aria-hidden="true" />
                  SVG
                </Button>
              </div>
            </OptionBar>
            {view === "chart" ? (
              <div className="overflow-hidden rounded-lg border border-border">
                <Chart
                  data={data}
                  kind={kind}
                  width={width - 2}
                  theme={theme}
                  title={title}
                  xLabel={xLabel}
                  yLabel={yLabel}
                  svgRef={svgRef}
                />
              </div>
            ) : (
              rows && (
                <DataGrid
                  headers={rows[0]}
                  rows={rows.slice(1)}
                  height={360}
                  caption="Chart data"
                />
              )
            )}
          </>
        )}
        {table && empty && (
          <StatusLine
            error={
              kind === "scatter"
                ? "Choose number columns for both axes to draw a scatter plot."
                : "Nothing to draw yet: choose a column of numbers under Values, or Count rows."
            }
          />
        )}
      </div>
    </div>
  );
};

export default CsvChartMaker;
