"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { CircleAlert } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

import { columnKey } from "../_table/column-picker";
import { InlineSelect, OptionBar, StatusLine } from "../_table/controls";
import {
  CsvOutput,
  ResultPreview,
  useCsvTable,
  useCsvWriteOptions,
} from "../_table/csv-output";
import { DataInput, useDataSource } from "../_table/data-input";
import type { DateOrder } from "../_table/dates";
import { formatCount } from "../_table/format";
import { originalHeader } from "../_table/table";
import { cleanTable, type CellStep, type ColumnAction } from "./logic";

const ACTIONS: { value: ColumnAction; label: string }[] = [
  { value: "keep", label: "Leave as is" },
  { value: "upper", label: "UPPER CASE" },
  { value: "lower", label: "lower case" },
  { value: "title", label: "Title Case" },
  { value: "sentence", label: "Sentence case" },
  { value: "number", label: "Plain number (₹1,23,456.50 → 123456.5)" },
  { value: "date", label: "Date as YYYY-MM-DD" },
  { value: "phone", label: "Phone: digits only" },
];

const NO_ACTIONS: ColumnAction[] = [];

const DATE_ORDERS = [
  { value: "dmy", label: "Day first (31/01/2026)" },
  { value: "mdy", label: "Month first (01/31/2026)" },
] as const satisfies readonly { value: DateOrder; label: string }[];

const SAMPLE = `Name , Email,Phone,Joined,Amount,City
  asha   RAO,asha@example.com,+91 98450-12345,31/01/2026,"₹1,23,456.50",bengaluru
RAVI KUMAR ,ravi@example.com,(080) 2222 3333,1-Feb-26,"Rs. 2,450",CHENNAI
,,,,,
neha gupta\u200B,neha@example.com,98111 22334,"Feb 3, 2026",n/a,delhi
Fatima “Fiza” Shaikh,fatima@example.com,9876543210,2026-02-04,899,Mumbai`;

/** CSV cleaner: fixes spacing and invisible characters, finds and replaces, and standardises columns. */
const CsvCleaner = () => {
  const source = useDataSource();
  const output = useCsvWriteOptions();
  const [hasHeader, setHasHeader] = useState(true);
  const [cellSteps, setCellSteps] = useState<Record<CellStep, boolean>>({
    invisible: true,
    quotes: false,
    trim: true,
    collapse: true,
  });
  const [removeEmptyRows, setRemoveEmptyRows] = useState(true);
  const [removeEmptyColumns, setRemoveEmptyColumns] = useState(false);
  const [find, setFind] = useState("");
  const [replaceWith, setReplaceWith] = useState("");
  const [regex, setRegex] = useState(false);
  const [matchCase, setMatchCase] = useState(false);
  const [replaceColumn, setReplaceColumn] = useState("-1");
  const [dateOrder, setDateOrder] = useState<DateOrder>("dmy");
  const [chosen, setChosen] = useState<{
    key: string;
    actions: ColumnAction[];
  }>({ key: "", actions: [] });

  const text = useDeferredValue(source.text);
  const { parsed, table } = useCsvTable(text, hasHeader);
  const key = columnKey(table?.headers);
  const actions = chosen.key === key ? chosen.actions : NO_ACTIONS;
  const deferredFind = useDeferredValue(find);

  const result = useMemo(
    () =>
      table &&
      cleanTable(
        hasHeader && parsed
          ? {
              ...table,
              headers: originalHeader(parsed.rows, table.headers.length),
            }
          : table,
        {
          cellSteps,
          removeEmptyRows,
          removeEmptyColumns,
          columnActions: actions,
          dateOrder,
          replace: deferredFind
            ? {
                find: deferredFind,
                replace: replaceWith,
                regex,
                matchCase,
                column: Number(replaceColumn),
              }
            : null,
        },
      ),
    [
      table,
      parsed,
      hasHeader,
      cellSteps,
      removeEmptyRows,
      removeEmptyColumns,
      actions,
      dateOrder,
      deferredFind,
      replaceWith,
      regex,
      matchCase,
      replaceColumn,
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

  /** Turns one cell-level step on or off. */
  const toggleStep = (step: CellStep, on: boolean) =>
    setCellSteps((current) => ({ ...current, [step]: on }));
  /** Sets what happens to one column. */
  const setAction = (index: number, action: ColumnAction) => {
    const next = table ? table.headers.map((_, i) => actions[i] ?? "keep") : [];
    next[index] = action;
    setChosen({ key, actions: next });
  };
  const sampleRow =
    table?.rows.find((row) => row.some((cell) => cell.trim() !== "")) ?? [];
  const columnOptions = [
    { value: "-1", label: "All columns" },
    ...(table?.headers.map((header, index) => ({
      value: String(index),
      label: header || `Column ${index + 1}`,
    })) ?? []),
  ];

  return (
    <div className="space-y-5">
      <DataInput
        source={source}
        label="CSV input"
        accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
        placeholder="Paste CSV or cells copied from a spreadsheet, or drop a file"
        sample={SAMPLE}
        compact
      />

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Every cell</legend>
        <OptionBar>
          <Checkbox
            label="First row is headers"
            checked={hasHeader}
            onChange={(event) => setHasHeader(event.target.checked)}
          />
          <Checkbox
            label="Trim spaces at the ends"
            checked={cellSteps.trim}
            onChange={(event) => toggleStep("trim", event.target.checked)}
          />
          <Checkbox
            label="Collapse repeated spaces"
            checked={cellSteps.collapse}
            onChange={(event) => toggleStep("collapse", event.target.checked)}
          />
          <Checkbox
            label="Remove invisible characters"
            checked={cellSteps.invisible}
            onChange={(event) => toggleStep("invisible", event.target.checked)}
          />
          <Checkbox
            label="Straight quotes and dashes"
            checked={cellSteps.quotes}
            onChange={(event) => toggleStep("quotes", event.target.checked)}
          />
          <Checkbox
            label="Remove empty rows"
            checked={removeEmptyRows}
            onChange={(event) => setRemoveEmptyRows(event.target.checked)}
          />
          <Checkbox
            label="Remove empty columns"
            checked={removeEmptyColumns}
            onChange={(event) => setRemoveEmptyColumns(event.target.checked)}
          />
        </OptionBar>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Find and replace</legend>
        <OptionBar>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted">Find</span>
            <Input
              value={find}
              onChange={(event) => setFind(event.target.value)}
              className="h-9 w-40 font-mono"
              spellCheck={false}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted">Replace with</span>
            <Input
              value={replaceWith}
              onChange={(event) => setReplaceWith(event.target.value)}
              placeholder="nothing"
              className="h-9 w-40 font-mono"
              spellCheck={false}
            />
          </label>
          <InlineSelect
            label="In"
            value={replaceColumn}
            options={columnOptions}
            onChange={setReplaceColumn}
          />
          <Checkbox
            label="Match case"
            checked={matchCase}
            onChange={(event) => setMatchCase(event.target.checked)}
          />
          <Checkbox
            label="Regular expression"
            checked={regex}
            onChange={(event) => setRegex(event.target.checked)}
          />
        </OptionBar>
        {result?.replaceError && (
          <StatusLine
            error={`Find pattern isn't valid: ${result.replaceError}`}
          />
        )}
      </fieldset>

      {table && table.headers.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">Columns</legend>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-surface-muted text-left">
                <tr>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Column
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Example
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Change to
                  </th>
                </tr>
              </thead>
              <tbody>
                {table.headers.map((header, index) => (
                  <tr
                    key={`${index}-${header}`}
                    className="border-t border-border"
                  >
                    <td className="px-3 py-1.5 font-medium">
                      {header || `Column ${index + 1}`}
                    </td>
                    <td className="max-w-48 truncate px-3 py-1.5 text-muted">
                      {sampleRow[index]}
                    </td>
                    <td className="px-3 py-1.5">
                      <Select
                        aria-label={`Change ${header || `column ${index + 1}`} to`}
                        value={actions[index] ?? "keep"}
                        onChange={(event) =>
                          setAction(index, event.target.value as ColumnAction)
                        }
                      >
                        {ACTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {actions.includes("date") && (
            <InlineSelect
              label="Dates like 05/04/2026 are"
              value={dateOrder}
              options={DATE_ORDERS}
              onChange={setDateOrder}
            />
          )}
        </fieldset>
      )}

      {result && table && (
        <section aria-label="What changed" className="space-y-2">
          <StatusLine
            success={
              result.changes.length
                ? result.changes
                    .map(
                      (change) =>
                        `${change.step}: ${formatCount(change.count)}`,
                    )
                    .join(" · ")
                : "Nothing needed changing with these options"
            }
          />
          {result.unconverted.map((entry) => (
            <p
              key={entry.column}
              className="flex items-start gap-1.5 text-sm text-warning"
            >
              <CircleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {table.headers[entry.column] || `Column ${entry.column + 1}`}:{" "}
              {formatCount(entry.count)}{" "}
              {entry.count === 1 ? "value" : "values"} left as they were, e.g.{" "}
              {entry.examples.map((example) => `“${example}”`).join(", ")}
            </p>
          ))}
        </section>
      )}

      {rows && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ResultPreview
            rows={rows}
            hasHeader={hasHeader}
            caption="Cleaned data"
          />
          <CsvOutput
            id="cleaner-output"
            rows={rows}
            inputDelimiter={parsed?.delimiter}
            options={output}
            fileName={source.file?.name}
            suffix="clean"
            placeholder="The cleaned CSV appears here"
          />
        </div>
      )}
    </div>
  );
};

export default CsvCleaner;
