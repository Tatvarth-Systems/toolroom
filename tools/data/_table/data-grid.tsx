"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import { cn } from "@/lib/utils";

import { formatCount } from "./format";
import type { SortDirection } from "./table";

const ROW_HEIGHT = 32;
const OVERSCAN = 12;
const WIDTH_SAMPLE = 200;

export type GridSort = { column: number; direction: SortDirection } | null;

type DataGridProps = {
  headers: readonly string[];
  rows: readonly (readonly string[])[];
  /** Positions of the rows to show, in display order; defaults to every row. */
  order?: readonly number[];
  sort?: GridSort;
  /** Makes headers clickable: ascending, then descending, then unsorted. */
  onSortChange?: (sort: GridSort) => void;
  /** Highlights a column, e.g. the one whose stats are shown. */
  activeColumn?: number;
  onColumnSelect?: (column: number) => void;
  /** Height of the scrolling area in pixels. */
  height?: number;
  caption: string;
};

/** Works out a column width in characters from its header and first rows. */
const columnWidth = (
  header: string,
  rows: readonly (readonly string[])[],
  column: number,
): number => {
  let longest = header.length + 3;
  for (const row of rows.slice(0, WIDTH_SAMPLE)) {
    longest = Math.max(longest, (row[column] ?? "").length);
  }
  return Math.min(Math.max(longest, 6), 36) + 2;
};

/** Shows a line break inside a cell as a visible mark, since grid rows are one line high. */
const oneLine = (cell: string): string => cell.replace(/\r?\n|\r/g, " ↵ ");

/** Read-only spreadsheet-style table that renders only the rows in view, so files with many thousands of rows stay smooth. */
export const DataGrid = ({
  headers,
  rows,
  order,
  sort = null,
  onSortChange,
  activeColumn,
  onColumnSelect,
  height = 420,
  caption,
}: DataGridProps) => {
  const [scrollTop, setScrollTop] = useState(0);
  const visible = order ?? rows.map((_, index) => index);
  const widths = useMemo(
    () => headers.map((header, column) => columnWidth(header, rows, column)),
    [headers, rows],
  );
  const numberWidth = Math.max(4, String(rows.length).length + 2);
  const totalWidth =
    numberWidth + widths.reduce((sum, width) => sum + width, 0);

  const first = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const last = Math.min(
    visible.length,
    Math.ceil((scrollTop + height) / ROW_HEIGHT) + OVERSCAN,
  );

  /** Cycles a column's sort: ascending, descending, then back to the original order. */
  const cycleSort = (column: number) => {
    if (!onSortChange) return;
    if (sort?.column !== column) onSortChange({ column, direction: "asc" });
    else if (sort.direction === "asc")
      onSortChange({ column, direction: "desc" });
    else onSortChange(null);
  };

  return (
    <div
      className="overflow-auto rounded-md border border-border bg-surface"
      style={{ maxHeight: height }}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      tabIndex={0}
      role="region"
      aria-label={caption}
    >
      <table
        className="table-fixed border-separate border-spacing-0 font-mono text-[13px]"
        style={{ width: `${totalWidth}ch`, minWidth: "100%" }}
        aria-rowcount={visible.length + 1}
      >
        <caption className="sr-only">{caption}</caption>
        <colgroup>
          <col style={{ width: `${numberWidth}ch` }} />
          {widths.map((width, column) => (
            <col key={column} style={{ width: `${width}ch` }} />
          ))}
        </colgroup>
        <thead className="sticky top-0 z-10">
          <tr aria-rowindex={1}>
            <th
              scope="col"
              className="border-r border-b border-border bg-surface-muted px-2 text-right font-sans text-xs font-medium text-muted"
              style={{ height: ROW_HEIGHT }}
            >
              <span className="sr-only">Row</span>#
            </th>
            {headers.map((header, column) => {
              const sorted =
                sort?.column === column ? sort.direction : undefined;
              const Icon =
                sorted === "asc"
                  ? ArrowUp
                  : sorted === "desc"
                    ? ArrowDown
                    : ArrowUpDown;
              return (
                <th
                  key={column}
                  scope="col"
                  aria-sort={
                    sorted === "asc"
                      ? "ascending"
                      : sorted === "desc"
                        ? "descending"
                        : undefined
                  }
                  className={cn(
                    "border-r border-b border-border bg-surface-muted p-0 text-left font-sans text-xs font-semibold last:border-r-0",
                    activeColumn === column && "bg-accent-soft",
                  )}
                  style={{ height: ROW_HEIGHT }}
                >
                  {onSortChange || onColumnSelect ? (
                    <button
                      type="button"
                      title={header}
                      onClick={() => {
                        cycleSort(column);
                        onColumnSelect?.(column);
                      }}
                      className="flex size-full cursor-pointer items-center gap-1 px-2 text-left hover:bg-border/60"
                    >
                      <span className="truncate">{header}</span>
                      {onSortChange && (
                        <Icon
                          className={cn(
                            "size-3 shrink-0",
                            !sorted && "text-muted/60",
                          )}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  ) : (
                    <span className="block truncate px-2" title={header}>
                      {header}
                    </span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {first > 0 && (
            <tr aria-hidden="true" style={{ height: first * ROW_HEIGHT }} />
          )}
          {visible.slice(first, last).map((rowIndex, offset) => {
            const row = rows[rowIndex];
            return (
              <tr
                key={rowIndex}
                aria-rowindex={first + offset + 2}
                className="even:bg-surface-muted/40 hover:bg-accent-soft/50"
                style={{ height: ROW_HEIGHT }}
              >
                <th
                  scope="row"
                  className="border-r border-b border-border px-2 text-right font-sans text-xs font-normal text-muted tabular-nums"
                >
                  {rowIndex + 1}
                </th>
                {headers.map((_, column) => {
                  const cell = row[column] ?? "";
                  return (
                    <td
                      key={column}
                      title={cell.length > 30 ? cell : undefined}
                      className={cn(
                        "truncate border-r border-b border-border px-2 whitespace-nowrap last:border-r-0",
                        activeColumn === column && "bg-accent-soft/40",
                      )}
                    >
                      {oneLine(cell)}
                    </td>
                  );
                })}
              </tr>
            );
          })}
          {last < visible.length && (
            <tr
              aria-hidden="true"
              style={{ height: (visible.length - last) * ROW_HEIGHT }}
            />
          )}
        </tbody>
      </table>
      {visible.length === 0 && (
        <p className="p-6 text-center text-sm text-muted">No rows to show.</p>
      )}
    </div>
  );
};

/** Short summary line for a grid, e.g. "Showing 120 of 5,000 rows · 8 columns". */
export const gridSummary = (
  shown: number,
  total: number,
  columns: number,
): string =>
  `${shown === total ? `${formatCount(total)} rows` : `Showing ${formatCount(shown)} of ${formatCount(total)} rows`} · ${formatCount(columns)} columns`;
