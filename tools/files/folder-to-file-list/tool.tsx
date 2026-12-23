"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, FileSpreadsheet, Printer } from "lucide-react";
import { createPortal, flushSync } from "react-dom";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { downloadBlob, downloadText } from "@/lib/download";
import { usePrintTitle } from "@/lib/use-print-title";
import { pluralize } from "@/lib/utils";
import { StatusLine } from "@/tools/data/_table/controls";
import { writeCsv } from "@/tools/data/_table/csv";
import { DataGrid } from "@/tools/data/_table/data-grid";
import { formatBytes } from "@/tools/data/_table/format";

import { FolderDrop } from "../_kit/folder-drop";
import { GatheredFiles } from "../_kit/gathered-files";
import { sampleFiles } from "../_kit/sample";
import { SampleButton } from "../_kit/sample-button";
import { useFiles } from "../_kit/use-files";
import { suggestName } from "../_kit/zip-name";
import {
  COLUMNS,
  drawTree,
  listFiles,
  topFolder,
  type ColumnId,
  type FileList,
  type SizeUnit,
  type SortBy,
} from "./logic";

/** Loads SheetJS in the browser only, so the server bundle never carries it. */
const loadWorkbook = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Workbooks are made in the browser."))
    : import("./workbook");

type View = "table" | "tree";

const SORTS: readonly { value: SortBy; label: string }[] = [
  { value: "path", label: "Folder, then name" },
  { value: "name", label: "Name" },
  { value: "type", label: "Type" },
  { value: "largest", label: "Largest first" },
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

/** The list on paper, which only shows up when the page is printed. */
const PrintedList = ({
  title,
  summary,
  list,
  tree,
}: {
  title: string;
  summary: string;
  list: FileList;
  tree?: string;
}) =>
  createPortal(
    <div className="print-only text-[9pt] text-black">
      <h1 className="text-[15pt] font-semibold">{title}</h1>
      <p className="mb-3">{summary}</p>
      {tree === undefined ? (
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {list.headers.map((header) => (
                <th
                  key={header}
                  className="border-b border-black py-1 pr-2 text-left"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.rows.map((row, index) => (
              <tr key={index} className="break-inside-avoid">
                {row.map(({ text }, column) => (
                  <td
                    key={column}
                    className="border-b border-neutral-300 py-0.5 pr-2 align-top break-words"
                  >
                    {text}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <pre className="font-mono whitespace-pre-wrap">{tree}</pre>
      )}
    </div>,
    document.body,
  );

/** Whether the page is being printed. Long lists are only drawn for that moment, since thousands of rows would slow the page down. */
const usePrinting = (): boolean => {
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    /** Draws the list before the browser takes its picture of the page. */
    const before = () => flushSync(() => setPrinting(true));
    /** Removes the list again. */
    const after = () => setPrinting(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  return printing;
};

/** Folder to File List: turns the content of a folder into a table, a text tree or a printed page. */
const FolderToFileList = () => {
  const state = useFiles();
  const { files } = state;
  const [columns, setColumns] = useState<ReadonlySet<ColumnId>>(
    new Set(["name", "folder", "size", "changed"]),
  );
  const [unit, setUnit] = useState<SizeUnit>("KB");
  const [sort, setSort] = useState<SortBy>("path");
  const [hideTop, setHideTop] = useState(true);
  const [links, setLinks] = useState(false);
  const [view, setView] = useState<View>("table");
  const [treeFiles, setTreeFiles] = useState(true);
  const [error, setError] = useState("");

  const list = useMemo(
    () => listFiles(files, { columns, unit, sort, hideTop }),
    [files, columns, unit, sort, hideTop],
  );
  const rows = useMemo(
    () => list.rows.map((row) => row.map(({ text }) => text)),
    [list],
  );
  const tree = useMemo(
    () => (view === "tree" ? drawTree(files, treeFiles) : ""),
    [files, view, treeFiles],
  );
  const name = suggestName(files);
  const title = `${name} file list`;
  usePrintTitle(title);
  const printing = usePrinting();
  const summary = `${pluralize(files.length, "file")}, ${formatBytes(
    files.reduce((sum, { file }) => sum + file.size, 0),
  )}`;

  /** Adds or removes a column. */
  const toggle = (id: ColumnId) => {
    const next = new Set(columns);
    if (!next.delete(id)) next.add(id);
    setColumns(next);
  };

  /** Saves the list as an Excel file. */
  const saveExcel = async () => {
    setError("");
    try {
      const { buildWorkbook } = await loadWorkbook();
      downloadBlob(
        new Blob([buildWorkbook(list, links)], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        }),
        `${title}.xlsx`,
      );
    } catch (problem) {
      setError(
        problem instanceof Error && problem.message.startsWith("Excel")
          ? problem.message
          : "The Excel file couldn't be made. Check your connection and try again, or save as CSV.",
      );
    }
  };

  return (
    <div className="space-y-5">
      <FolderDrop
        onFiles={state.add}
        title={state.empty ? "Drop a folder to list" : "Drop more to add it"}
        hint="Your browser may call this an upload. Only names, sizes and dates are read, and nothing leaves your device."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && (
          <SampleButton onClick={() => state.add(sampleFiles())} />
        )}
      </FolderDrop>
      {!state.empty && (
        <>
          <details className="rounded-lg border border-border px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium">
              {summary}. Show or remove some
            </summary>
            <div className="pt-3">
              <GatheredFiles state={state} />
            </div>
          </details>
          <SegmentedControl
            label="Kind of list"
            options={[
              { value: "table", label: "Table" },
              { value: "tree", label: "Folder tree" },
            ]}
            value={view}
            onChange={setView}
          />
          {view === "table" ? (
            <>
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Columns</legend>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  {COLUMNS.map(({ id, label }) => (
                    <Checkbox
                      key={id}
                      label={label}
                      checked={columns.has(id)}
                      onChange={() => toggle(id)}
                    />
                  ))}
                </div>
              </fieldset>
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  label="Sort by"
                  value={sort}
                  onChange={(value) => setSort(value as SortBy)}
                  options={SORTS}
                />
                <SelectField
                  label="Sizes in"
                  value={unit}
                  onChange={(value) => setUnit(value as SizeUnit)}
                  options={[
                    { value: "KB", label: "KB" },
                    { value: "MB", label: "MB" },
                    { value: "bytes", label: "Bytes" },
                  ]}
                />
                {topFolder(files) && (
                  <Checkbox
                    label={`Leave “${topFolder(files)}” out of folders and paths`}
                    checked={hideTop}
                    onChange={() => setHideTop(!hideTop)}
                  />
                )}
              </div>
              {columns.size > 0 ? (
                <DataGrid
                  headers={list.headers}
                  rows={rows}
                  caption="List of files"
                />
              ) : (
                <StatusLine error="Choose at least one column." />
              )}
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="lg"
                    disabled={!columns.size}
                    onClick={() => void saveExcel()}
                  >
                    <FileSpreadsheet aria-hidden="true" />
                    Save as Excel
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    disabled={!columns.size}
                    onClick={() =>
                      downloadText(
                        writeCsv([list.headers, ...rows], {
                          bom: true,
                          guardFormulas: true,
                        }),
                        `${title}.csv`,
                        "text/csv",
                      )
                    }
                  >
                    <Download aria-hidden="true" />
                    Save as CSV
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    disabled={!columns.size}
                    onClick={() => window.print()}
                  >
                    <Printer aria-hidden="true" />
                    Print or PDF
                  </Button>
                  <CopyButton
                    size="lg"
                    label="Copy for a spreadsheet"
                    value={
                      columns.size
                        ? writeCsv([list.headers, ...rows], { delimiter: "\t" })
                        : ""
                    }
                  />
                </div>
                <div>
                  <Checkbox
                    label="Link names and paths to the files in Excel"
                    checked={links}
                    onChange={() => setLinks(!links)}
                  />
                  {links && (
                    <p className="mt-1 text-xs text-muted">
                      {topFolder(files)
                        ? `Works while the Excel file lies next to the folder “${topFolder(files)}”, not in it.`
                        : "Works while the Excel file lies next to these files."}
                    </p>
                  )}
                </div>
                {error && <StatusLine error={error} />}
              </div>
            </>
          ) : (
            <>
              <Checkbox
                label="Show files, not only folders"
                checked={treeFiles}
                onChange={() => setTreeFiles(!treeFiles)}
              />
              <pre
                tabIndex={0}
                role="region"
                aria-label="Folder tree"
                className="max-h-105 overflow-auto rounded-md border border-border bg-surface p-3 font-mono text-[13px] leading-relaxed"
              >
                {tree}
              </pre>
              <div className="flex flex-wrap gap-2">
                <CopyButton size="lg" value={tree} />
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() =>
                    downloadText(tree, `${title}.txt`, "text/plain")
                  }
                >
                  <Download aria-hidden="true" />
                  Save as text
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => window.print()}
                >
                  <Printer aria-hidden="true" />
                  Print or PDF
                </Button>
              </div>
            </>
          )}
          {printing && (
            <PrintedList
              title={title}
              summary={summary}
              list={list}
              tree={view === "tree" ? tree : undefined}
            />
          )}
        </>
      )}
    </div>
  );
};

export default FolderToFileList;
