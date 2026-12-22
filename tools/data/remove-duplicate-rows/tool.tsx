"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { ColumnPicker, useColumnSelection } from "../_table/column-picker";
import { OptionBar, StatusLine } from "../_table/controls";
import {
  CsvOutput,
  ResultPreview,
  useCsvTable,
  useCsvWriteOptions,
} from "../_table/csv-output";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount } from "../_table/format";
import { findDuplicates } from "./logic";

const KEEP = [
  { value: "first", label: "First copy" },
  { value: "last", label: "Last copy" },
] as const;

const SHOW = [
  { value: "kept", label: "Rows kept" },
  { value: "removed", label: "Rows removed" },
] as const;

const SAMPLE = `name,email,phone,city
Asha Rao,asha@example.com,98450 12345,Bengaluru
Ravi Kumar,ravi@example.com,99000 11223,Chennai
Asha Rao,ASHA@example.com ,98450 12345,Bengaluru
Neha Gupta,neha@example.com,98111 22334,Delhi
Ravi Kumar,ravi@example.com,99000 11223,Chennai
Asha R.,asha@example.com,98450 12345,Mysuru`;

/** Removes duplicate rows from a CSV file, comparing whole rows or chosen key columns. */
const RemoveDuplicateRows = () => {
  const source = useDataSource();
  const output = useCsvWriteOptions();
  const [hasHeader, setHasHeader] = useState(true);
  const [ignoreCase, setIgnoreCase] = useState(true);
  const [ignoreSpaces, setIgnoreSpaces] = useState(true);
  const [keep, setKeep] = useState<"first" | "last">("first");
  const [show, setShow] = useState<"kept" | "removed">("kept");

  const text = useDeferredValue(source.text);
  const { parsed, table } = useCsvTable(text, hasHeader);
  const [columns, setColumns] = useColumnSelection(table?.headers);

  const result = useMemo(
    () =>
      table &&
      findDuplicates(table.rows, { columns, ignoreCase, ignoreSpaces, keep }),
    [table, columns, ignoreCase, ignoreSpaces, keep],
  );
  const rows = useMemo(() => {
    if (!table || !result) return null;
    const body =
      show === "kept"
        ? result.kept.map((index) => table.rows[index])
        : result.removed.map(({ index }) => table.rows[index]);
    return hasHeader ? [table.headers, ...body] : body;
  }, [table, result, show, hasHeader]);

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
          <ColumnPicker
            label="Compare rows by"
            headers={table.headers}
            selected={columns}
            onChange={setColumns}
            noneLabel="Every column"
          />
          <OptionBar>
            <Checkbox
              label="First row is headers"
              checked={hasHeader}
              onChange={(event) => setHasHeader(event.target.checked)}
            />
            <Checkbox
              label="Ignore upper / lower case"
              checked={ignoreCase}
              onChange={(event) => setIgnoreCase(event.target.checked)}
            />
            <Checkbox
              label="Ignore extra spaces"
              checked={ignoreSpaces}
              onChange={(event) => setIgnoreSpaces(event.target.checked)}
            />
            <SegmentedControl
              label="Keep"
              options={KEEP}
              value={keep}
              onChange={setKeep}
            />
          </OptionBar>
        </>
      )}

      {result && table && (
        <StatusLine
          success={
            result.removed.length
              ? `${formatCount(result.removed.length)} duplicate ${result.removed.length === 1 ? "row" : "rows"} removed · ${formatCount(result.kept.length)} of ${formatCount(table.rows.length)} kept`
              : `No duplicates found in ${formatCount(table.rows.length)} rows`
          }
        />
      )}

      {rows && (
        <>
          <SegmentedControl
            label="Show"
            options={SHOW}
            value={show}
            onChange={setShow}
          />
          <div className="grid gap-4 lg:grid-cols-2">
            <ResultPreview
              rows={rows}
              hasHeader={hasHeader}
              caption={show === "kept" ? "Rows kept" : "Rows removed"}
            />
            <CsvOutput
              id="dedupe-output"
              rows={rows}
              inputDelimiter={parsed?.delimiter}
              options={output}
              fileName={source.file?.name}
              suffix={show === "kept" ? "deduplicated" : "duplicates"}
              placeholder="The rows appear here"
              label={show === "kept" ? "Rows kept" : "Rows removed"}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default RemoveDuplicateRows;
