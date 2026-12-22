"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

import { OptionBar, StatusLine } from "../_table/controls";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount, renameExtension } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { ORDERS_CSV } from "../_table/samples";
import type { Table } from "../_table/table";
import { csvToHtmlTable } from "./logic";

const PREVIEW_ROWS = 50;

/** Shows how the table will look, built with React from the same data rather than by injecting the HTML. */
const Preview = ({
  table,
  caption,
  hasHeader,
}: {
  table: Table;
  caption: string;
  hasHeader: boolean;
}) => (
  <div className="overflow-x-auto rounded-lg border border-border bg-surface p-3">
    <table className="border-collapse text-sm">
      {caption.trim() && (
        <caption className="pb-2 text-left font-semibold">{caption}</caption>
      )}
      {hasHeader && (
        <thead>
          <tr>
            {table.headers.map((header, index) => (
              <th
                key={index}
                scope="col"
                className="border border-border bg-surface-muted px-2.5 py-1.5 text-left"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {table.rows.slice(0, PREVIEW_ROWS).map((row, r) => (
          <tr key={r}>
            {row.map((cell, c) => (
              <td
                key={c}
                className="border border-border px-2.5 py-1.5 whitespace-pre-line"
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    {table.rows.length > PREVIEW_ROWS && (
      <p className="mt-2 text-xs text-muted">
        Preview shows the first {PREVIEW_ROWS} rows. The HTML includes all{" "}
        {formatCount(table.rows.length)}.
      </p>
    )}
  </div>
);

/** CSV to HTML table converter with optional caption, class and inline styles. */
const CsvToHtmlTable = () => {
  const source = useDataSource();
  const [hasHeader, setHasHeader] = useState(true);
  const [caption, setCaption] = useState("");
  const [className, setClassName] = useState("");
  const [inlineStyles, setInlineStyles] = useState(false);
  const [alignNumbers, setAlignNumbers] = useState(true);
  const [pretty, setPretty] = useState(true);

  const text = useDeferredValue(source.text);
  const result = useMemo(
    () =>
      csvToHtmlTable(text, {
        hasHeader,
        caption,
        className,
        inlineStyles,
        alignNumbers,
        pretty,
      }),
    [text, hasHeader, caption, className, inlineStyles, alignNumbers, pretty],
  );

  return (
    <div className="space-y-4">
      <OptionBar>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted">Caption</span>
          <Input
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            className="h-9 w-48"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted">Class</span>
          <Input
            value={className}
            onChange={(event) => setClassName(event.target.value)}
            placeholder="e.g. table"
            className="h-9 w-40 font-mono"
            spellCheck={false}
          />
        </label>
      </OptionBar>
      <OptionBar>
        <Checkbox
          label="First row is headers"
          checked={hasHeader}
          onChange={(event) => setHasHeader(event.target.checked)}
        />
        <Checkbox
          label="Inline styles"
          checked={inlineStyles}
          onChange={(event) => setInlineStyles(event.target.checked)}
        />
        <Checkbox
          label="Right-align numbers"
          checked={alignNumbers}
          onChange={(event) => setAlignNumbers(event.target.checked)}
        />
        <Checkbox
          label="Indent"
          checked={pretty}
          onChange={(event) => setPretty(event.target.checked)}
        />
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="CSV or TSV input"
          accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
          placeholder="Paste CSV, or cells copied from Excel or Google Sheets"
          sample={ORDERS_CSV}
        />
        <OutputPanel
          id="html-table-output"
          label="HTML"
          value={result?.output ?? ""}
          filename={renameExtension(source.file?.name, "html", "table")}
          mime="text/html"
          placeholder="The <table> code appears here"
        />
      </div>

      <StatusLine
        success={
          result
            ? `${formatCount(result.table.rows.length)} rows · ${formatCount(result.table.headers.length)} columns`
            : undefined
        }
      />
      {result && result.table.headers.length > 0 && (
        <section aria-label="Table preview" className="space-y-2">
          <h2 className="text-sm font-medium text-muted">Preview</h2>
          <Preview
            table={result.table}
            caption={caption}
            hasHeader={hasHeader}
          />
        </section>
      )}
    </div>
  );
};

export default CsvToHtmlTable;
