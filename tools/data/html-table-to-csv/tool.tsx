"use client";

import {
  useDeferredValue,
  useMemo,
  useState,
  type ClipboardEvent,
} from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";

import {
  DELIMITER_OPTIONS,
  INDENT_OPTIONS,
  InlineSelect,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import { writeCsv, type Delimiter } from "../_table/csv";
import { DataGrid } from "../_table/data-grid";
import { DataInput, useDataSource } from "../_table/data-input";
import {
  formatCount,
  renameExtension,
  type JsonIndent,
} from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { toTable } from "../_table/table";
import {
  gridToJson,
  readHtmlTables,
  tableLabel,
  toGridTable,
  type RawTable,
} from "./logic";

const FORMATS = [
  { value: "csv", label: "CSV" },
  { value: "json", label: "JSON" },
] as const;

const SAMPLE = `<table>
  <caption>Plans</caption>
  <thead>
    <tr><th rowspan="2">Plan</th><th colspan="2">Price (₹)</th></tr>
    <tr><th>Monthly</th><th>Yearly</th></tr>
  </thead>
  <tbody>
    <tr><td>Starter</td><td>499</td><td>4,990</td></tr>
    <tr><td>Team</td><td>1999</td><td>19,990</td></tr>
    <tr><td colspan="3">Prices include GST.</td></tr>
  </tbody>
</table>`;

/** HTML table to CSV converter: paste a table copied from a web page, or its HTML, and save it as CSV or JSON. */
const HtmlTableToCsv = () => {
  const source = useDataSource();
  const [tableIndex, setTableIndex] = useState(0);
  const [repeatSpans, setRepeatSpans] = useState(false);
  const [mergeHeaders, setMergeHeaders] = useState(true);
  const [format, setFormat] = useState<"csv" | "json">("csv");
  const [delimiter, setDelimiter] = useState<Delimiter>(",");
  const [indent, setIndent] = useState<JsonIndent>("2");

  const html = useDeferredValue(source.text);
  const raw = useMemo<RawTable[]>(
    () => (html.trim() ? readHtmlTables(html) : []),
    [html],
  );
  const tables = useMemo(
    () => raw.map((table) => toGridTable(table, { repeatSpans, mergeHeaders })),
    [raw, repeatSpans, mergeHeaders],
  );
  const table = tables[Math.min(tableIndex, tables.length - 1)] ?? tables[0];
  const hasHeader = (table?.headerRows ?? 0) > 0;
  const output = useMemo(() => {
    if (!table) return "";
    return format === "csv"
      ? writeCsv(table.rows, { delimiter })
      : gridToJson(table.rows, hasHeader, indent);
  }, [table, format, delimiter, hasHeader, indent]);
  const preview = useMemo(
    () => table && toTable(table.rows, hasHeader),
    [table, hasHeader],
  );

  /** Takes the HTML version of copied web content, so a table copied from a page keeps its structure. */
  const paste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const copied = event.clipboardData.getData("text/html");
    if (!/<table[\s>]/i.test(copied)) return;
    event.preventDefault();
    source.setText(copied);
  };

  return (
    <div className="space-y-4">
      <DataInput
        source={source}
        label="Paste a table from a web page, or its HTML"
        accept=".html,.htm,.xhtml,.txt,text/html"
        placeholder={
          "Select a table on any web page, copy it and paste here.\nOr paste HTML that contains a <table>, or open a saved .html page."
        }
        sample={SAMPLE}
        onPaste={paste}
        compact
      />

      {html.trim() !== "" && tables.length === 0 && (
        <StatusLine error="No table found. Copy the table itself from the page, or paste HTML that contains a <table> element." />
      )}

      {table && preview && (
        <>
          <OptionBar>
            {tables.length > 1 && (
              <InlineSelect
                label="Table"
                value={String(tableIndex)}
                options={tables.map((entry, index) => ({
                  value: String(index),
                  label: tableLabel(entry, index),
                }))}
                onChange={(value) => setTableIndex(Number(value))}
              />
            )}
            <Checkbox
              label="Repeat merged cells"
              checked={repeatSpans}
              onChange={(event) => setRepeatSpans(event.target.checked)}
            />
            <Checkbox
              label="Combine header rows"
              checked={mergeHeaders}
              onChange={(event) => setMergeHeaders(event.target.checked)}
            />
          </OptionBar>
          <OptionBar>
            <SegmentedControl
              label="Save as"
              options={FORMATS}
              value={format}
              onChange={setFormat}
            />
            {format === "csv" ? (
              <InlineSelect
                label="Separator"
                value={delimiter}
                options={DELIMITER_OPTIONS}
                onChange={setDelimiter}
              />
            ) : (
              <InlineSelect
                label="Indent"
                value={indent}
                options={INDENT_OPTIONS}
                onChange={setIndent}
              />
            )}
          </OptionBar>

          <StatusLine
            success={`${tables.length === 1 ? "1 table found" : `${tables.length} tables found`} · ${formatCount(preview.rows.length)} rows × ${formatCount(preview.headers.length)} columns`}
          />
          <div className="grid gap-4 lg:grid-cols-2">
            <DataGrid
              headers={preview.headers}
              rows={preview.rows}
              height={320}
              caption="Preview of the chosen table"
            />
            <OutputPanel
              id="html-table-output"
              label={format === "csv" ? "CSV" : "JSON"}
              value={output}
              filename={renameExtension(
                source.file?.name ?? (table.caption || undefined),
                format === "json" ? "json" : "csv",
                "table",
              )}
              mime={format === "json" ? "application/json" : "text/csv"}
              placeholder="The table's data appears here"
            />
          </div>
        </>
      )}
    </div>
  );
};

export default HtmlTableToCsv;
