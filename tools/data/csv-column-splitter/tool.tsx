"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { columnKey } from "../_table/column-picker";
import { InlineSelect, OptionBar, StatusLine } from "../_table/controls";
import {
  CsvOutput,
  ResultPreview,
  useCsvTable,
  useCsvWriteOptions,
} from "../_table/csv-output";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount } from "../_table/format";
import {
  parsePositions,
  splitColumn,
  type SplitMethod,
  type SplitOptions,
} from "./logic";

const METHODS = [
  { value: "separator", label: "At a separator" },
  { value: "name", label: "Full name" },
  { value: "positions", label: "At positions" },
] as const satisfies readonly { value: SplitMethod; label: string }[];

const SEPARATORS = [
  { value: ",", label: "Comma" },
  { value: " ", label: "Space" },
  { value: ";", label: "Semicolon" },
  { value: "-", label: "Hyphen" },
  { value: "/", label: "Slash" },
  { value: "|", label: "Pipe" },
  { value: "@", label: "@ (email)" },
  { value: "custom", label: "Other…" },
] as const;

const LIMITS = [
  { value: "all", label: "Every one" },
  { value: "first", label: "First only" },
  { value: "last", label: "Last only" },
] as const;

const SAMPLE = `id,name,address,email
1,Dr. Asha K. Rao,"12 MG Road, Bengaluru, Karnataka",asha@example.com
2,Ravi Kumar,"Baner, Pune, Maharashtra",ravi@example.com
3,Smt. Lakshmi Devi,"Anna Nagar, Chennai",lakshmi@example.org
4,Neha Gupta,"Saket, New Delhi, Delhi",neha@example.com`;

/** Splits one CSV column into several: at a separator, at fixed positions, or a full name into its parts. */
const CsvColumnSplitter = () => {
  const source = useDataSource();
  const output = useCsvWriteOptions();
  const [hasHeader, setHasHeader] = useState(true);
  const [chosenColumn, setChosenColumn] = useState<{
    key: string;
    column: string;
  }>({ key: "", column: "" });
  const [method, setMethod] = useState<SplitMethod>("separator");
  const [preset, setPreset] = useState<string>(",");
  const [custom, setCustom] = useState("");
  const [regex, setRegex] = useState(false);
  const [limit, setLimit] = useState<SplitOptions["limit"]>("all");
  const [positions, setPositions] = useState("2, 4");
  const [trim, setTrim] = useState(true);
  const [keepOriginal, setKeepOriginal] = useState(false);

  const text = useDeferredValue(source.text);
  const { parsed, table } = useCsvTable(text, hasHeader);
  const key = columnKey(table?.headers);
  // Starts on the first column whose values contain the chosen separator, or the first column.
  const column =
    chosenColumn.key === key && chosenColumn.column !== ""
      ? Number(chosenColumn.column)
      : Math.max(
          0,
          table?.headers.findIndex((_, index) =>
            table.rows.some((row) => (row[index] ?? "").includes(",")),
          ) ?? 0,
        );

  const separator = preset === "custom" ? custom : preset;
  const result = useMemo(
    () =>
      table &&
      splitColumn(table, {
        column,
        method,
        separator,
        regex: preset === "custom" && regex,
        limit,
        positions: parsePositions(positions),
        trim,
        keepOriginal,
      }),
    [
      table,
      column,
      method,
      separator,
      preset,
      regex,
      limit,
      positions,
      trim,
      keepOriginal,
    ],
  );
  const rows = useMemo(
    () =>
      result &&
      (hasHeader
        ? [result.table.headers, ...result.table.rows]
        : result.table.rows),
    [result, hasHeader],
  );

  return (
    <div className="space-y-4">
      <DataInput
        source={source}
        label="CSV input"
        accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
        placeholder="Paste CSV or cells copied from a spreadsheet, or drop a file"
        sample={SAMPLE}
        compact
      />

      {table && (
        <>
          <OptionBar>
            <InlineSelect
              label="Column"
              value={String(column)}
              options={table.headers.map((header, index) => ({
                value: String(index),
                label: header || `Column ${index + 1}`,
              }))}
              onChange={(value) => setChosenColumn({ key, column: value })}
            />
            <SegmentedControl
              label="Split"
              options={METHODS}
              value={method}
              onChange={setMethod}
            />
          </OptionBar>
          <OptionBar>
            {method === "separator" && (
              <>
                <InlineSelect
                  label="Separator"
                  value={preset}
                  options={SEPARATORS}
                  onChange={setPreset}
                />
                {preset === "custom" && (
                  <>
                    <Input
                      aria-label="Custom separator"
                      value={custom}
                      onChange={(event) => setCustom(event.target.value)}
                      placeholder="e.g. -- or \d+"
                      className="h-9 w-32 font-mono"
                      spellCheck={false}
                    />
                    <Checkbox
                      label="Regular expression"
                      checked={regex}
                      onChange={(event) => setRegex(event.target.checked)}
                    />
                  </>
                )}
                <SegmentedControl
                  label="Split at"
                  options={LIMITS}
                  value={limit}
                  onChange={setLimit}
                />
              </>
            )}
            {method === "positions" && (
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted">Cut after character</span>
                <Input
                  value={positions}
                  onChange={(event) => setPositions(event.target.value)}
                  placeholder="e.g. 2, 4"
                  className="h-9 w-32 font-mono"
                  spellCheck={false}
                />
              </label>
            )}
            {method !== "name" && (
              <Checkbox
                label="Trim spaces"
                checked={trim}
                onChange={(event) => setTrim(event.target.checked)}
              />
            )}
            <Checkbox
              label="Keep original column"
              checked={keepOriginal}
              onChange={(event) => setKeepOriginal(event.target.checked)}
            />
            <Checkbox
              label="First row is headers"
              checked={hasHeader}
              onChange={(event) => setHasHeader(event.target.checked)}
            />
          </OptionBar>
        </>
      )}

      {result && (
        <StatusLine
          error={
            result.error && `Separator pattern isn't valid: ${result.error}`
          }
          success={`${formatCount(result.table.rows.length)} rows · ${result.added >= 0 ? "+" : ""}${result.added} ${Math.abs(result.added) === 1 ? "column" : "columns"}`}
        />
      )}

      {rows && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ResultPreview
            rows={rows}
            hasHeader={hasHeader}
            caption="Data with the column split"
          />
          <CsvOutput
            id="splitter-output"
            rows={rows}
            inputDelimiter={parsed?.delimiter}
            options={output}
            fileName={source.file?.name}
            suffix="split"
            placeholder="The CSV with the split column appears here"
          />
        </div>
      )}
    </div>
  );
};

export default CsvColumnSplitter;
