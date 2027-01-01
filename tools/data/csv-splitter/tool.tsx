"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Download, FileArchive } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob, downloadText } from "@/lib/download";

import { InlineSelect, OptionBar, StatusLine } from "../_table/controls";
import { writeCsv } from "../_table/csv";
import {
  CsvWriteControls,
  resolveDelimiter,
  useCsvTable,
  useCsvWriteOptions,
} from "../_table/csv-output";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount } from "../_table/format";
import { ORDERS_CSV } from "../_table/samples";
import { originalHeader } from "../_table/table";
import { createZip } from "../_table/zip";
import { splitRows, type SplitBy } from "./logic";

const KINDS = [
  { value: "rows", label: "Rows per file" },
  { value: "files", label: "Number of files" },
  { value: "column", label: "By column value" },
] as const;

const LISTED = 50;

/** CSV splitter: breaks a large CSV into smaller files, keeping the header in each. */
const CsvSplitter = () => {
  const source = useDataSource();
  const output = useCsvWriteOptions();
  const [hasHeader, setHasHeader] = useState(true);
  const [repeatHeader, setRepeatHeader] = useState(true);
  const [kind, setKind] = useState<SplitBy["kind"]>("rows");
  const [size, setSize] = useState("1000");
  const [count, setCount] = useState("4");
  const [columnChoice, setColumnChoice] = useState("");

  const text = useDeferredValue(source.text);
  const { parsed, table } = useCsvTable(text, hasHeader);
  const headers = table?.headers ?? [];
  const column = Math.min(
    Number(
      columnChoice ||
        headers.findIndex((header) =>
          /city|state|region|branch|category/i.test(header),
        ),
    ),
    headers.length - 1,
  );
  const result = useMemo(() => {
    if (!table) return null;
    const by: SplitBy =
      kind === "rows"
        ? { kind, size: Number(size) || 1 }
        : kind === "files"
          ? { kind, count: Number(count) || 1 }
          : { kind, column: Math.max(0, column) };
    return splitRows(table.rows, by);
  }, [table, kind, size, count, column]);

  const delimiter = resolveDelimiter(output.delimiter, parsed?.delimiter);
  const extension = delimiter === "\t" ? "tsv" : "csv";
  const base = (source.file?.name ?? "data").replace(/\.[^.]+$/, "") || "data";
  /** Writes one part as CSV, with the header row when asked. */
  const partText = (rows: string[][]) =>
    writeCsv(
      hasHeader && repeatHeader && parsed
        ? [originalHeader(parsed.rows, headers.length), ...rows]
        : rows,
      { delimiter, bom: output.bom },
    );
  /** Downloads every part as one ZIP archive. */
  const downloadAll = () => {
    if (!result) return;
    const zip = createZip(
      result.parts.map((part) => ({
        name: `${base}-${part.label}.${extension}`,
        data: partText(part.rows),
      })),
    );
    downloadBlob(
      new Blob([zip as BlobPart], { type: "application/zip" }),
      `${base}-split.zip`,
    );
  };

  return (
    <div className="space-y-4">
      <DataInput
        source={source}
        label="CSV input"
        accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
        placeholder="Paste CSV or drop a large file to split"
        sample={ORDERS_CSV}
        compact
      />

      <OptionBar>
        <SegmentedControl
          label="Split by"
          options={KINDS}
          value={kind}
          onChange={setKind}
        />
        {kind === "rows" && (
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted">Rows per file</span>
            <Input
              inputMode="numeric"
              value={size}
              onChange={(event) =>
                setSize(event.target.value.replace(/\D/g, ""))
              }
              className="h-9 w-28"
            />
          </label>
        )}
        {kind === "files" && (
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted">Files</span>
            <Input
              inputMode="numeric"
              value={count}
              onChange={(event) =>
                setCount(event.target.value.replace(/\D/g, ""))
              }
              className="h-9 w-20"
            />
          </label>
        )}
        {kind === "column" && headers.length > 0 && (
          <InlineSelect
            label="Column"
            value={String(Math.max(0, column))}
            options={headers.map((header, index) => ({
              value: String(index),
              label: header || `Column ${index + 1}`,
            }))}
            onChange={setColumnChoice}
          />
        )}
      </OptionBar>
      <OptionBar>
        <Checkbox
          label="First row is headers"
          checked={hasHeader}
          onChange={(event) => setHasHeader(event.target.checked)}
        />
        {hasHeader && (
          <Checkbox
            label="Header in every file"
            checked={repeatHeader}
            onChange={(event) => setRepeatHeader(event.target.checked)}
          />
        )}
        <CsvWriteControls options={output} />
      </OptionBar>

      {result?.error && <StatusLine error={result.error} />}
      {result && !result.error && table && result.parts.length > 0 && (
        <section aria-label="Files" className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <StatusLine
              success={`${formatCount(table.rows.length)} rows → ${formatCount(result.parts.length)} ${result.parts.length === 1 ? "file" : "files"}`}
            />
            <Button onClick={downloadAll} className="ml-auto">
              <FileArchive aria-hidden="true" />
              Download all as ZIP
            </Button>
          </div>
          <ul className="divide-y divide-border rounded-lg border border-border">
            {result.parts.slice(0, LISTED).map((part) => (
              <li
                key={part.label}
                className="flex items-center gap-3 px-3 py-2 text-sm"
              >
                <span className="min-w-0 flex-1 truncate font-mono">
                  {base}-{part.label}.{extension}
                </span>
                <span className="shrink-0 text-muted">
                  {formatCount(part.rows.length)}{" "}
                  {part.rows.length === 1 ? "row" : "rows"}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Download ${base}-${part.label}.${extension}`}
                  onClick={() =>
                    downloadText(
                      partText(part.rows),
                      `${base}-${part.label}.${extension}`,
                      extension === "tsv"
                        ? "text/tab-separated-values"
                        : "text/csv",
                    )
                  }
                >
                  <Download aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
          {result.parts.length > LISTED && (
            <p className="text-sm text-muted">
              The first {LISTED} files are listed. The ZIP contains all{" "}
              {formatCount(result.parts.length)}.
            </p>
          )}
        </section>
      )}
    </div>
  );
};

export default CsvSplitter;
