"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Download, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { downloadText } from "@/lib/download";
import { numberLocale } from "@/lib/money";

import {
  InlineSelect,
  INPUT_DELIMITER_OPTIONS,
  IssueList,
  OptionBar,
} from "../_table/controls";
import {
  delimiterName,
  parseCsv,
  writeCsv,
  type Delimiter,
} from "../_table/csv";
import { DataGrid, gridSummary, type GridSort } from "../_table/data-grid";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount, renameExtension } from "../_table/format";
import { ORDERS_CSV } from "../_table/samples";
import {
  columnValues,
  originalHeader,
  sortRowIndexes,
  toTable,
} from "../_table/table";
import { columnStats, filterRows } from "./logic";

const TYPE_LABELS = {
  empty: "Empty",
  number: "Numbers",
  boolean: "True / false",
  date: "Dates",
  text: "Text",
} as const;

/** Formats a number for the stats panel without long tails of decimals. */
const formatNumber = (value: number): string =>
  value.toLocaleString(numberLocale(), { maximumFractionDigits: 2 });

/** CSV viewer: opens a file as a sortable, searchable table with per-column stats and export of the visible rows. */
const CsvViewer = () => {
  const source = useDataSource();
  const [delimiter, setDelimiter] = useState<Delimiter | "auto">("auto");
  const [hasHeader, setHasHeader] = useState(true);
  const [query, setQuery] = useState("");
  const [searchColumn, setSearchColumn] = useState(-1);
  const [sort, setSort] = useState<GridSort>(null);
  const [selected, setSelected] = useState<number | undefined>(undefined);

  const text = useDeferredValue(source.text);
  const parsed = useMemo(
    () => (text.trim() ? parseCsv(text, { delimiter }) : null),
    [text, delimiter],
  );
  const table = useMemo(
    () => (parsed ? toTable(parsed.rows, hasHeader) : null),
    [parsed, hasHeader],
  );
  const deferredQuery = useDeferredValue(query);

  const order = useMemo(() => {
    if (!table) return [];
    const column = searchColumn < table.headers.length ? searchColumn : -1;
    const matches = filterRows(table, deferredQuery, column);
    return sort && sort.column < table.headers.length
      ? sortRowIndexes(table.rows, sort.column, sort.direction, matches)
      : matches;
  }, [table, deferredQuery, searchColumn, sort]);

  const activeColumn =
    table && selected !== undefined && selected < table.headers.length
      ? selected
      : undefined;
  const stats = useMemo(
    () =>
      table && activeColumn !== undefined
        ? columnStats(columnValues(table, activeColumn))
        : null,
    [table, activeColumn],
  );

  /** Builds delimited text from the rows currently shown, in their shown order. */
  const visibleText = (separator: string) =>
    table
      ? writeCsv(
          [
            ...(hasHeader && parsed
              ? [originalHeader(parsed.rows, table.headers.length)]
              : []),
            ...order.map((index) => table.rows[index]),
          ],
          { delimiter: separator },
        )
      : "";

  return (
    <div className="space-y-4">
      <DataInput
        source={source}
        label="CSV file"
        accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
        placeholder="Open or drop a CSV or TSV file, or paste its contents here"
        sample={ORDERS_CSV}
        compact
      />

      {table && parsed && (
        <>
          <OptionBar>
            <InlineSelect
              label="Separator"
              value={delimiter}
              options={INPUT_DELIMITER_OPTIONS}
              onChange={setDelimiter}
            />
            <Checkbox
              label="First row is headers"
              checked={hasHeader}
              onChange={(event) => setHasHeader(event.target.checked)}
            />
            <div className="flex basis-full flex-wrap items-center gap-2 sm:min-w-60 sm:flex-1 sm:basis-auto">
              <div className="relative min-w-40 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search rows"
                  aria-label="Search rows"
                  className="h-9 pl-8"
                />
              </div>
              <Select
                value={searchColumn}
                onChange={(event) =>
                  setSearchColumn(Number(event.target.value))
                }
                aria-label="Column to search"
                className="max-w-44"
              >
                <option value={-1}>All columns</option>
                {table.headers.map((header, index) => (
                  <option key={index} value={index}>
                    {header}
                  </option>
                ))}
              </Select>
            </div>
          </OptionBar>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted" role="status">
              {gridSummary(
                order.length,
                table.rows.length,
                table.headers.length,
              )}{" "}
              · {delimiterName(parsed.delimiter)}-separated
            </p>
            <div className="flex gap-2">
              <CopyButton
                value={order.length ? visibleText("\t") : ""}
                label="Copy for spreadsheet"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  downloadText(
                    visibleText(","),
                    renameExtension(source.file?.name, "csv", "rows"),
                    "text/csv",
                  )
                }
                disabled={order.length === 0}
              >
                <Download aria-hidden="true" />
                Download rows
              </Button>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_16rem]">
            <DataGrid
              headers={table.headers}
              rows={table.rows}
              order={order}
              sort={sort}
              onSortChange={setSort}
              activeColumn={activeColumn}
              onColumnSelect={setSelected}
              height={480}
              caption="CSV file as a table"
            />
            <aside
              className="space-y-3 rounded-lg border border-border bg-surface-muted/40 p-4 text-sm"
              aria-live="polite"
            >
              {stats && activeColumn !== undefined ? (
                <>
                  <h3
                    className="truncate font-sans text-base font-semibold"
                    title={table.headers[activeColumn]}
                  >
                    {table.headers[activeColumn]}
                  </h3>
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                    <dt className="text-muted">Holds</dt>
                    <dd>{TYPE_LABELS[stats.type]}</dd>
                    <dt className="text-muted">Filled</dt>
                    <dd className="tabular-nums">
                      {formatCount(stats.filled)}
                    </dd>
                    <dt className="text-muted">Empty</dt>
                    <dd className="tabular-nums">{formatCount(stats.empty)}</dd>
                    <dt className="text-muted">Distinct</dt>
                    <dd className="tabular-nums">
                      {formatCount(stats.unique)}
                    </dd>
                    {stats.numbers && (
                      <>
                        <dt className="text-muted">Smallest</dt>
                        <dd className="tabular-nums">
                          {formatNumber(stats.numbers.min)}
                        </dd>
                        <dt className="text-muted">Largest</dt>
                        <dd className="tabular-nums">
                          {formatNumber(stats.numbers.max)}
                        </dd>
                        <dt className="text-muted">Total</dt>
                        <dd className="tabular-nums">
                          {formatNumber(stats.numbers.sum)}
                        </dd>
                        <dt className="text-muted">Average</dt>
                        <dd className="tabular-nums">
                          {formatNumber(stats.numbers.mean)}
                        </dd>
                      </>
                    )}
                  </dl>
                  {stats.top.length > 0 && (
                    <div>
                      <p className="mb-1 text-muted">Most common</p>
                      <ol className="space-y-0.5">
                        {stats.top.map((entry) => (
                          <li
                            key={entry.value}
                            className="flex justify-between gap-2"
                          >
                            <span className="truncate" title={entry.value}>
                              {entry.value}
                            </span>
                            <span className="shrink-0 text-muted tabular-nums">
                              {formatCount(entry.count)}
                            </span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-muted">
                  Click a column heading to sort by it and see what the column
                  holds: how many cells are empty, how many values are distinct,
                  and totals for numbers.
                </p>
              )}
            </aside>
          </div>
          <IssueList issues={parsed.issues} />
        </>
      )}
    </div>
  );
};

export default CsvViewer;
