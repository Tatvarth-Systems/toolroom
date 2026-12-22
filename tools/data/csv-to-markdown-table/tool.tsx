"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { InlineSelect, OptionBar, StatusLine } from "../_table/controls";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount, renameExtension } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { csvToTextTable, type Alignment, type TableFormat } from "./logic";

const FORMATS = [
  { value: "markdown", label: "Markdown" },
  { value: "ascii", label: "ASCII" },
  { value: "unicode", label: "Unicode box" },
  { value: "jira", label: "Jira / Confluence" },
] as const;

const ALIGNMENTS = [
  { value: "auto", label: "Auto (numbers right)" },
  { value: "left", label: "Left" },
  { value: "center", label: "Centre" },
  { value: "right", label: "Right" },
] as const satisfies readonly { value: Alignment; label: string }[];

const SAMPLE = `Plan,Monthly (₹),Users,Support
Starter,499,1,Email
Team,1999,10,"Email, chat"
Business,4999,50,Priority`;

/** CSV to Markdown table converter, with ASCII, Unicode box and Jira outputs too. */
const CsvToMarkdownTable = () => {
  const source = useDataSource();
  const [format, setFormat] = useState<TableFormat>("markdown");
  const [alignment, setAlignment] = useState<Alignment>("auto");
  const [hasHeader, setHasHeader] = useState(true);
  const [pad, setPad] = useState(true);

  const text = useDeferredValue(source.text);
  const result = useMemo(
    () => csvToTextTable(text, { format, alignment, hasHeader, pad }),
    [text, format, alignment, hasHeader, pad],
  );

  return (
    <div className="space-y-4">
      <OptionBar>
        <SegmentedControl
          label="Table style"
          options={FORMATS}
          value={format}
          onChange={setFormat}
        />
        {format !== "jira" && (
          <InlineSelect
            label="Align"
            value={alignment}
            options={ALIGNMENTS}
            onChange={setAlignment}
          />
        )}
        <Checkbox
          label="First row is headers"
          checked={hasHeader}
          onChange={(event) => setHasHeader(event.target.checked)}
        />
        {format === "markdown" && (
          <Checkbox
            label="Line up columns"
            checked={pad}
            onChange={(event) => setPad(event.target.checked)}
          />
        )}
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="CSV or TSV input"
          accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
          placeholder="Paste CSV, or cells copied from Excel or Google Sheets"
          sample={SAMPLE}
        />
        <OutputPanel
          id="text-table-output"
          label="Table"
          value={result?.output ?? ""}
          filename={renameExtension(
            source.file?.name,
            format === "markdown" ? "md" : "txt",
            "table",
          )}
          mime={format === "markdown" ? "text/markdown" : "text/plain"}
          placeholder="The table appears here"
        />
      </div>

      <StatusLine
        success={
          result
            ? `${formatCount(result.table.rows.length)} rows · ${formatCount(result.table.headers.length)} columns`
            : undefined
        }
      />
    </div>
  );
};

export default CsvToMarkdownTable;
