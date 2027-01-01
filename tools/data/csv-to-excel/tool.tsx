"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { downloadBlob } from "@/lib/download";

import { OptionBar, StatusLine } from "../_table/controls";
import { DataGrid, gridSummary } from "../_table/data-grid";
import { DataInput, useDataSource } from "../_table/data-input";
import { FileDrop } from "../_table/file-drop";
import { FileChips, useTextFiles } from "../_table/file-list";
import { ORDERS_CSV } from "../_table/samples";
import { toTable } from "../_table/table";
import { rowsFromText } from "./rows";

/** Loads SheetJS in the browser only, when a workbook is built, so the server bundle never carries it. */
const loadLogic = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Workbooks are built in the browser."))
    : import("./logic");

const ACCEPT =
  ".csv,.tsv,.txt,.json,text/csv,text/tab-separated-values,application/json,text/plain";

/** CSV to Excel converter: one or more CSV, TSV or JSON files become sheets of a single .xlsx workbook. */
const CsvToExcel = () => {
  const pasted = useDataSource();
  const files = useTextFiles();
  const [fileName, setFileName] = useState("");
  const [detectTypes, setDetectTypes] = useState(true);
  const [hasHeader, setHasHeader] = useState(true);
  const [fitColumns, setFitColumns] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const text = useDeferredValue(pasted.text);
  const sources = useMemo(
    () => [
      ...(text.trim() ? [{ name: pasted.file?.name ?? "Sheet1", text }] : []),
      ...files.files.map((file) => ({ name: file.name, text: file.text })),
    ],
    [text, pasted.file, files.files],
  );
  const first = useMemo(
    () => (sources[0] ? rowsFromText(sources[0].text) : null),
    [sources],
  );
  const preview = useMemo(
    () => (first?.rows.length ? toTable(first.rows, hasHeader) : null),
    [first, hasHeader],
  );
  const outputName = `${(fileName.trim() || sources[0]?.name.replace(/\.[^.]+$/, "") || "data").replace(/\.xlsx$/i, "")}.xlsx`;

  /** Builds the workbook with the spreadsheet library, loaded on first use, and saves it. */
  const download = async () => {
    setBusy(true);
    setError("");
    try {
      const { buildWorkbook } = await loadLogic();
      const bytes = buildWorkbook(sources, {
        detectTypes,
        hasHeader,
        fitColumns,
      });
      downloadBlob(
        new Blob([bytes as BlobPart], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        outputName,
      );
    } catch (problem) {
      setError(
        problem instanceof Error && problem.name === "SheetLimitError"
          ? problem.message
          : "The workbook couldn't be created. Check that the input is valid CSV or JSON.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={pasted}
          label="Paste CSV, TSV or JSON"
          accept={ACCEPT}
          placeholder={
            "Paste data here, or open a file.\nIt becomes the first sheet."
          }
          sample={ORDERS_CSV}
        />
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted">More sheets</p>
          <FileDrop
            accept={ACCEPT}
            multiple
            onFiles={(chosen) => void files.add(chosen)}
            title="Drop CSV, TSV or JSON files"
            hint="Each file becomes its own sheet, named after the file"
            className="min-h-56 lg:min-h-72"
          />
        </div>
      </div>
      <FileChips files={files.files} onRemove={files.remove} />

      <OptionBar>
        <Checkbox
          label="First row is headers"
          checked={hasHeader}
          onChange={(event) => setHasHeader(event.target.checked)}
        />
        <Checkbox
          label="Store numbers, dates and true / false as values"
          checked={detectTypes}
          onChange={(event) => setDetectTypes(event.target.checked)}
        />
        <Checkbox
          label="Fit column widths"
          checked={fitColumns}
          onChange={(event) => setFitColumns(event.target.checked)}
        />
      </OptionBar>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted">File name</span>
          <Input
            value={fileName}
            onChange={(event) => setFileName(event.target.value)}
            placeholder={outputName}
            className="h-9 w-56"
          />
        </label>
        <Button
          onClick={() => void download()}
          disabled={sources.length === 0 || busy || Boolean(first?.error)}
        >
          <Download aria-hidden="true" />
          {busy
            ? "Building…"
            : `Download .xlsx${sources.length > 1 ? ` (${sources.length} sheets)` : ""}`}
        </Button>
      </div>

      <StatusLine
        error={error || first?.error || files.error}
        success={
          preview
            ? `${sources[0].name}: ${gridSummary(preview.rows.length, preview.rows.length, preview.headers.length)}`
            : undefined
        }
      />
      {preview && (
        <DataGrid
          headers={preview.headers}
          rows={preview.rows}
          height={320}
          caption="Preview of the first sheet"
        />
      )}
    </div>
  );
};

export default CsvToExcel;
