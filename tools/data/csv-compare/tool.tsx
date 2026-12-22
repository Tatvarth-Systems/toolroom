"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { columnKey, ColumnPicker } from "../_table/column-picker";
import { InlineSelect, OptionBar, StatusLine } from "../_table/controls";
import { parseCsv } from "../_table/csv";
import { CsvOutput, useCsvWriteOptions } from "../_table/csv-output";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount } from "../_table/format";
import { toTable } from "../_table/table";
import { changeRows, compareTables, suggestCompareKey } from "./logic";

const BEFORE = `sku,product,price,stock,status
NB-01,Notebook A5,120,40,active
PN-02,Gel pen pack,90,120,active
BP-03,Backpack,899,15,active
LS-04,Laptop sleeve,650,8,active
EP-05,Earphones,1499,22,active`;

const AFTER = `sku,product,price,stock,status
NB-01,Notebook A5,135,40,active
PN-02,Gel Pen Pack,90,95,active
LS-04,Laptop sleeve,650,8,discontinued
EP-05,Earphones,1499,22,active
PB-06,Power bank,1299,30,active`;

const SHOWN = 200;

/** Reads a pasted or opened CSV as a table with a header row. */
const useTable = (text: string) =>
  useMemo(() => {
    if (!text.trim()) return null;
    const parsed = parseCsv(text);
    return { delimiter: parsed.delimiter, table: toTable(parsed.rows, true) };
  }, [text]);

/** Short summary of a row for the added and removed lists. */
const preview = (row: Record<string, string>) =>
  Object.values(row).filter(Boolean).slice(0, 5).join(" · ");

/** CSV compare: finds the rows and cells that changed between two versions of a file. */
const CsvCompare = () => {
  const before = useDataSource();
  const after = useDataSource();
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [trimSpaces, setTrimSpaces] = useState(true);
  const [numbersByValue, setNumbersByValue] = useState(true);
  const [layout, setLayout] = useState<"wide" | "long">("long");
  const output = useCsvWriteOptions();

  const a = useTable(useDeferredValue(before.text));
  const b = useTable(useDeferredValue(after.text));
  const pairKey = `${columnKey(a?.table.headers)}\u0002${columnKey(b?.table.headers)}`;
  const suggested = useMemo(
    () => (a && b ? suggestCompareKey(a.table, b.table) : null),
    [a, b],
  );
  const [chosen, setChosen] = useState<{
    key: string;
    column?: string | null;
    ignore: number[];
  }>({ key: "", ignore: [] });
  const choice =
    chosen.key === pairKey ? chosen : { key: pairKey, ignore: [] as number[] };
  const keyColumn = choice.column === undefined ? suggested : choice.column;

  const afterHeaders = b?.table.headers;
  const ignore = useMemo(
    () => choice.ignore.map((index) => afterHeaders?.[index] ?? ""),
    [choice.ignore, afterHeaders],
  );
  const result = useMemo(
    () =>
      a && b
        ? compareTables(a.table, b.table, {
            key: keyColumn,
            ignoreCase,
            trimSpaces,
            numbersByValue,
            ignore,
          })
        : null,
    [a, b, keyColumn, ignoreCase, trimSpaces, numbersByValue, ignore],
  );
  const report = useMemo(
    () => (result?.ok ? changeRows(result, layout) : null),
    [result, layout],
  );
  const shared = result?.ok ? result.columns : [];
  const identical =
    result?.ok &&
    !result.added.length &&
    !result.removed.length &&
    !result.changed.length &&
    !result.addedColumns.length &&
    !result.removedColumns.length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={before}
          label="Old version"
          accept=".csv,.tsv,.txt,text/csv,text/plain"
          placeholder="Paste or drop the earlier file"
          sample={BEFORE}
          compact
        />
        <DataInput
          source={after}
          label="New version"
          accept=".csv,.tsv,.txt,text/csv,text/plain"
          placeholder="Paste or drop the later file"
          sample={AFTER}
          compact
        />
      </div>

      {a && b && (
        <div className="space-y-4 rounded-lg border border-border p-4">
          <InlineSelect
            label="Match rows by"
            value={keyColumn ?? ""}
            options={[
              { value: "", label: "Row position" },
              ...shared.map((column) => ({
                value: column,
                label: column || "(no name)",
              })),
            ]}
            onChange={(value) =>
              setChosen({ ...choice, column: value === "" ? null : value })
            }
          />
          <ColumnPicker
            label="Columns to ignore"
            headers={b.table.headers}
            selected={choice.ignore}
            onChange={(ignored) =>
              setChosen({ ...choice, column: keyColumn, ignore: ignored })
            }
            noneLabel="Compare every column"
          />
          <OptionBar>
            <Checkbox
              label="Ignore upper / lower case"
              checked={ignoreCase}
              onChange={(event) => setIgnoreCase(event.target.checked)}
            />
            <Checkbox
              label="Ignore extra spaces"
              checked={trimSpaces}
              onChange={(event) => setTrimSpaces(event.target.checked)}
            />
            <Checkbox
              label="Compare numbers by value"
              checked={numbersByValue}
              onChange={(event) => setNumbersByValue(event.target.checked)}
            />
          </OptionBar>
        </div>
      )}

      {result && !result.ok && <StatusLine error={result.error} />}
      {result?.ok && (
        <>
          <StatusLine
            success={
              identical
                ? "No differences: the two files hold the same data under these settings."
                : `${formatCount(result.changed.length)} changed · ${formatCount(result.added.length)} added · ${formatCount(result.removed.length)} removed · ${formatCount(result.unchanged)} unchanged${
                    keyColumn === null ? " (matched by row position)" : ""
                  }`
            }
          />
          {(result.addedColumns.length > 0 ||
            result.removedColumns.length > 0 ||
            result.duplicates.before + result.duplicates.after > 0) && (
            <ul className="space-y-1 rounded-lg border border-border bg-warning-soft px-4 py-3 text-sm">
              {result.addedColumns.length > 0 && (
                <li>New columns: {result.addedColumns.join(", ")}</li>
              )}
              {result.removedColumns.length > 0 && (
                <li>
                  Columns no longer there: {result.removedColumns.join(", ")}
                </li>
              )}
              {result.duplicates.before + result.duplicates.after > 0 && (
                <li>
                  {formatCount(
                    result.duplicates.before + result.duplicates.after,
                  )}{" "}
                  rows share a “{keyColumn}” with an earlier row and were
                  skipped. Choose a column that is unique in each file.
                </li>
              )}
            </ul>
          )}

          {!identical && (
            <section className="space-y-3" aria-label="Differences">
              {result.changed.length > 0 && (
                <div className="overflow-hidden rounded-lg border border-border">
                  <h3 className="border-b border-border bg-surface-muted px-4 py-2 text-sm font-medium">
                    Changed rows
                  </h3>
                  <ul className="max-h-120 divide-y divide-border overflow-y-auto">
                    {result.changed.slice(0, SHOWN).map((change) => (
                      <li
                        key={change.key}
                        className="space-y-1 px-4 py-2 text-sm"
                      >
                        <p className="font-medium break-all">{change.key}</p>
                        {change.cells.map((cell) => (
                          <p
                            key={cell.column}
                            className="flex flex-wrap items-baseline gap-x-2 break-all"
                          >
                            <span className="text-muted">{cell.column}</span>
                            <del className="rounded bg-danger-soft px-1 text-danger decoration-1">
                              {cell.before || "(empty)"}
                            </del>
                            <span aria-hidden="true" className="text-muted">
                              →
                            </span>
                            <ins className="rounded bg-success-soft px-1 text-success no-underline">
                              {cell.after || "(empty)"}
                            </ins>
                          </p>
                        ))}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="grid gap-3 lg:grid-cols-2">
                {[
                  {
                    title: "Added rows",
                    entries: result.added,
                    tone: "border-l-success",
                  },
                  {
                    title: "Removed rows",
                    entries: result.removed,
                    tone: "border-l-danger",
                  },
                ].map(
                  ({ title, entries, tone }) =>
                    entries.length > 0 && (
                      <div
                        key={title}
                        className={`overflow-hidden rounded-lg border border-l-4 border-border ${tone}`}
                      >
                        <h3 className="border-b border-border bg-surface-muted px-4 py-2 text-sm font-medium">
                          {title} ({formatCount(entries.length)})
                        </h3>
                        <ul className="max-h-80 divide-y divide-border overflow-y-auto">
                          {entries.slice(0, SHOWN).map((entry) => (
                            <li
                              key={entry.key}
                              className="px-4 py-2 text-sm break-all"
                            >
                              {preview(entry.row)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ),
                )}
              </div>
              {result.changed.length +
                result.added.length +
                result.removed.length >
                SHOWN && (
                <p className="text-sm text-muted">
                  Long lists show the first {SHOWN}; the download below has
                  every difference.
                </p>
              )}
            </section>
          )}

          {report && !identical && (
            <CsvOutput
              id="compare-output"
              rows={report}
              inputDelimiter={b?.delimiter}
              options={output}
              fileName={after.file?.name}
              suffix="changes"
              label="Changes as CSV"
              placeholder="The list of changes appears here"
              controls={
                <SegmentedControl
                  label="Layout"
                  value={layout}
                  options={[
                    { value: "long", label: "One change per line" },
                    { value: "wide", label: "One row per record" },
                  ]}
                  onChange={setLayout}
                />
              }
            />
          )}
        </>
      )}
    </div>
  );
};

export default CsvCompare;
