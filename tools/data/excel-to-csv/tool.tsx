"use client";

import { useMemo, useState } from "react";
import { FileArchive, FileSpreadsheet, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { downloadBlob } from "@/lib/download";

import {
  DELIMITER_OPTIONS,
  INDENT_OPTIONS,
  InlineSelect,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import type { Delimiter } from "../_table/csv";
import { DataGrid, gridSummary } from "../_table/data-grid";
import { FileDrop } from "../_table/file-drop";
import { formatBytes, type JsonIndent } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { toTable } from "../_table/table";
import { createZip } from "../_table/zip";
import type { ExportFormat, SheetRows, ValueMode } from "./logic";

/** Loads SheetJS in the browser only, when a file is opened, so the server bundle never carries it. */
const loadLogic = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Workbooks are read in the browser."))
    : import("./logic");

type WorkbookModule = typeof import("./logic");

const ACCEPT =
  ".xlsx,.xlsm,.xlsb,.xls,.ods,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,application/vnd.oasis.opendocument.spreadsheet";

const MODES = [
  { value: "plain", label: "Plain values" },
  { value: "shown", label: "As shown in Excel" },
] as const;

const FORMATS = [
  { value: "csv", label: "CSV" },
  { value: "json", label: "JSON" },
] as const;

/** Excel to CSV converter: opens a workbook on the device and exports any sheet, or all of them, as CSV or JSON. */
const ExcelToCsv = () => {
  const [workbook, setWorkbook] = useState<WorkbookModule | null>(null);
  const [file, setFile] = useState<{
    name: string;
    size: number;
    bytes: Uint8Array;
  } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<ValueMode>("plain");
  const [fillMerged, setFillMerged] = useState(false);
  const [sheetIndex, setSheetIndex] = useState(0);
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [delimiter, setDelimiter] = useState<Delimiter>(",");
  const [bom, setBom] = useState(false);
  const [indent, setIndent] = useState<JsonIndent>("2");

  /** Loads the spreadsheet reader on first use and keeps the chosen file's bytes. */
  const open = async (chosen: File) => {
    setLoading(true);
    setError("");
    try {
      const [module, buffer] = await Promise.all([
        loadLogic(),
        chosen.arrayBuffer(),
      ]);
      setWorkbook(module);
      setFile({
        name: chosen.name,
        size: chosen.size,
        bytes: new Uint8Array(buffer),
      });
      setSheetIndex(0);
    } catch {
      setError(`${chosen.name} couldn't be opened.`);
    } finally {
      setLoading(false);
    }
  };

  const opened = useMemo((): { sheets: SheetRows[] | null; error: string } => {
    if (!workbook || !file) return { sheets: null, error: "" };
    try {
      return {
        sheets: workbook.readWorkbook(file.bytes, { mode, fillMerged }),
        error: "",
      };
    } catch (problem) {
      const message = problem instanceof Error ? problem.message : "";
      return {
        sheets: null,
        error: /password|encrypt/i.test(message)
          ? "This workbook is password-protected. Open it in Excel, remove the password, save it and try again."
          : `${file.name} isn't a spreadsheet this tool can read. Try saving it as .xlsx first.`,
      };
    }
  }, [workbook, file, mode, fillMerged]);
  const sheets = opened.sheets;

  const sheet = sheets?.[Math.min(sheetIndex, sheets.length - 1)];
  const exportOptions = { format, delimiter, bom, hasHeader: true, indent };
  const output = useMemo(
    () =>
      workbook && sheet
        ? workbook.exportSheet(sheet.rows, {
            format,
            delimiter,
            bom,
            hasHeader: true,
            indent,
          })
        : "",
    [workbook, sheet, format, delimiter, bom, indent],
  );
  const preview = useMemo(
    () => (sheet ? toTable(sheet.rows, true) : null),
    [sheet],
  );
  const extension =
    format === "json" ? "json" : delimiter === "\t" ? "tsv" : "csv";
  const baseName = file?.name.replace(/\.[^.]+$/, "") ?? "workbook";

  /** Downloads every sheet as its own file inside one ZIP archive. */
  const downloadAll = () => {
    if (!workbook || !sheets) return;
    const zip = createZip(
      sheets.map((entry) => ({
        name: workbook.sheetFileName(entry.name, extension),
        data: workbook.exportSheet(entry.rows, exportOptions),
      })),
    );
    downloadBlob(
      new Blob([zip as BlobPart], { type: "application/zip" }),
      `${baseName}.zip`,
    );
  };

  /** Forgets the open workbook. */
  const close = () => {
    setFile(null);
    setError("");
  };

  return (
    <div className="space-y-4">
      {file ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface-muted/40 px-4 py-3">
          <FileSpreadsheet className="size-5 text-muted" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted">
              {formatBytes(file.size)}
              {sheets &&
                ` · ${sheets.length} ${sheets.length === 1 ? "sheet" : "sheets"}`}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={close}>
            <X aria-hidden="true" />
            Close
          </Button>
        </div>
      ) : (
        <FileDrop
          accept={ACCEPT}
          onFiles={([chosen]) => void open(chosen)}
          title={
            loading
              ? "Opening…"
              : "Drop an Excel or OpenDocument spreadsheet here"
          }
          hint=".xlsx, .xlsm, .xlsb, .xls and .ods · opened on your device, never uploaded"
        />
      )}

      {(error || opened.error) && <StatusLine error={error || opened.error} />}

      {sheets && sheet && preview && (
        <>
          <OptionBar>
            {sheets.length > 1 && (
              <InlineSelect
                label="Sheet"
                value={String(sheetIndex)}
                options={sheets.map((entry, index) => ({
                  value: String(index),
                  label: `${entry.name}${entry.hidden ? " (hidden)" : ""}`,
                }))}
                onChange={(value) => setSheetIndex(Number(value))}
              />
            )}
            <SegmentedControl
              label="Values"
              options={MODES}
              value={mode}
              onChange={setMode}
            />
            <Checkbox
              label="Repeat merged cells"
              checked={fillMerged}
              onChange={(event) => setFillMerged(event.target.checked)}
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
              <>
                <InlineSelect
                  label="Separator"
                  value={delimiter}
                  options={DELIMITER_OPTIONS}
                  onChange={setDelimiter}
                />
                <Checkbox
                  label="UTF-8 marker for Excel"
                  checked={bom}
                  onChange={(event) => setBom(event.target.checked)}
                />
              </>
            ) : (
              <InlineSelect
                label="Indent"
                value={indent}
                options={INDENT_OPTIONS}
                onChange={setIndent}
              />
            )}
            {sheets.length > 1 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={downloadAll}
                className="ml-auto"
              >
                <FileArchive aria-hidden="true" />
                All sheets as ZIP
              </Button>
            )}
          </OptionBar>

          <p className="text-sm text-muted" role="status">
            {sheet.name}:{" "}
            {gridSummary(
              preview.rows.length,
              preview.rows.length,
              preview.headers.length,
            )}
          </p>
          {preview.headers.length > 0 ? (
            <DataGrid
              headers={preview.headers}
              rows={preview.rows}
              height={320}
              caption={`Preview of ${sheet.name}`}
            />
          ) : (
            <p className="text-sm text-muted">This sheet is empty.</p>
          )}
          <OutputPanel
            id="excel-output"
            label={format === "json" ? "JSON" : "CSV"}
            value={output}
            filename={
              workbook?.sheetFileName(
                sheets.length > 1 ? `${baseName} - ${sheet.name}` : baseName,
                extension,
              ) ?? `data.${extension}`
            }
            mime={format === "json" ? "application/json" : "text/csv"}
            placeholder="The sheet's contents appear here"
          />
        </>
      )}
    </div>
  );
};

export default ExcelToCsv;
