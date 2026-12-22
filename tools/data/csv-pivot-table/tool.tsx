"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import { columnKey, ColumnPicker } from "../_table/column-picker";
import {
  InlineSelect,
  INPUT_DELIMITER_OPTIONS,
  OptionBar,
  StatusLine,
} from "../_table/controls";
import { parseCsv, type Delimiter } from "../_table/csv";
import {
  CsvOutput,
  ResultPreview,
  useCsvWriteOptions,
} from "../_table/csv-output";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount } from "../_table/format";
import { SALES_CSV } from "../_table/samples";
import { toTable } from "../_table/table";
import {
  AGGREGATE_LABELS,
  formatPivotCell,
  pivotTable,
  suggestPivot,
  type Aggregate,
  type Measure,
  type PivotSort,
} from "./logic";

type Config = { rows: number[]; column: number | null; measures: Measure[] };

const SORT_OPTIONS = [
  { value: "label", label: "By label" },
  { value: "value-desc", label: "Largest first" },
  { value: "value-asc", label: "Smallest first" },
] as const satisfies readonly { value: PivotSort; label: string }[];

const AGGREGATE_OPTIONS = (Object.keys(AGGREGATE_LABELS) as Aggregate[]).map(
  (value) => ({ value, label: AGGREGATE_LABELS[value] }),
);

/** CSV pivot table: groups rows and totals, counts or averages values, with an optional cross-tab column. */
const CsvPivotTable = () => {
  const source = useDataSource();
  const [delimiter, setDelimiter] = useState<Delimiter | "auto">("auto");
  const [totals, setTotals] = useState(true);
  const [sort, setSort] = useState<PivotSort>("value-desc");
  const output = useCsvWriteOptions();

  const text = useDeferredValue(source.text);
  const parsed = useMemo(
    () => (text.trim() ? parseCsv(text, { delimiter }) : null),
    [text, delimiter],
  );
  const table = useMemo(() => parsed && toTable(parsed.rows, true), [parsed]);
  const key = columnKey(table?.headers);

  // The chosen fields belong to one set of columns; a different file starts again from a suggestion.
  const [state, setState] = useState<{ key: string; config: Config } | null>(
    null,
  );
  const suggested = useMemo(
    () => (table ? { column: null, ...suggestPivot(table) } : null),
    [table],
  );
  const config: Config | null =
    state && state.key === key ? state.config : suggested;
  /** Changes part of the field choice. */
  const update = (change: Partial<Config>) =>
    config && setState({ key, config: { ...config, ...change } });

  const result = useMemo(
    () =>
      table && config ? pivotTable(table, { ...config, totals, sort }) : null,
    [table, config, totals, sort],
  );
  const rows = useMemo(
    () =>
      result?.ok
        ? [
            result.headers,
            ...result.rows.map((row) => row.map(formatPivotCell)),
          ]
        : null,
    [result],
  );
  const headers = table?.headers ?? [];
  const columnOptions = headers.map((header, index) => ({
    value: String(index),
    label: header || `Column ${index + 1}`,
  }));

  /** Replaces one measure. */
  const setMeasure = (index: number, measure: Measure) =>
    config &&
    update({
      measures: config.measures.map((current, position) =>
        position === index ? measure : current,
      ),
    });

  return (
    <div className="space-y-4">
      <DataInput
        source={source}
        label="CSV data"
        accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
        placeholder="Paste CSV with a header row, or drop a file"
        sample={SALES_CSV}
        compact
        controls={
          <InlineSelect
            label="Separator"
            value={delimiter}
            options={INPUT_DELIMITER_OPTIONS}
            onChange={setDelimiter}
          />
        }
      />

      {table && config && (
        <div className="space-y-4 rounded-lg border border-border p-4">
          <ColumnPicker
            label="Rows: group by"
            headers={headers}
            selected={config.rows}
            onChange={(selected) => update({ rows: selected })}
            noneLabel="No grouping"
          />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <InlineSelect
              label="Columns"
              value={config.column === null ? "" : String(config.column)}
              options={[{ value: "", label: "None" }, ...columnOptions]}
              onChange={(value) =>
                update({ column: value === "" ? null : Number(value) })
              }
            />
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm text-muted">Values</legend>
            {config.measures.map((measure, index) => (
              <div key={index} className="flex flex-wrap items-center gap-2">
                <InlineSelect
                  label="Calculate"
                  value={measure.aggregate}
                  options={AGGREGATE_OPTIONS}
                  onChange={(aggregate) =>
                    setMeasure(index, {
                      aggregate,
                      column:
                        aggregate !== "count" && measure.column === null
                          ? (suggested?.measures[0]?.column ?? 0)
                          : measure.column,
                    })
                  }
                />
                <InlineSelect
                  label="of"
                  value={
                    measure.column === null ? "rows" : String(measure.column)
                  }
                  options={
                    measure.aggregate === "count"
                      ? [{ value: "rows", label: "Rows" }, ...columnOptions]
                      : columnOptions
                  }
                  onChange={(value) =>
                    setMeasure(index, {
                      ...measure,
                      column: value === "rows" ? null : Number(value),
                    })
                  }
                />
                {config.measures.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove value ${index + 1}`}
                    onClick={() =>
                      update({
                        measures: config.measures.filter(
                          (_, position) => position !== index,
                        ),
                      })
                    }
                  >
                    <X aria-hidden="true" />
                  </Button>
                )}
              </div>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                update({
                  measures: [
                    ...config.measures,
                    { column: null, aggregate: "count" },
                  ],
                })
              }
            >
              <Plus aria-hidden="true" />
              Add value
            </Button>
          </fieldset>
          <OptionBar>
            <InlineSelect
              label="Sort rows"
              value={sort}
              options={SORT_OPTIONS}
              onChange={setSort}
            />
            <Checkbox
              label="Totals"
              checked={totals}
              onChange={(event) => setTotals(event.target.checked)}
            />
          </OptionBar>
        </div>
      )}

      {result && !result.ok && <StatusLine error={result.error} />}
      {result?.ok && (
        <StatusLine
          success={`${formatCount(result.groups)} ${result.groups === 1 ? "group" : "groups"} from ${formatCount(table?.rows.length ?? 0)} rows${
            result.skipped
              ? ` · ${formatCount(result.skipped)} ${result.skipped === 1 ? "cell that isn't a number was" : "cells that aren't numbers were"} left out`
              : ""
          }`}
        />
      )}

      {rows && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ResultPreview
            rows={rows}
            hasHeader
            caption="Pivot table"
            height={360}
          />
          <CsvOutput
            id="pivot-output"
            rows={rows}
            inputDelimiter={parsed?.delimiter}
            options={output}
            fileName={source.file?.name}
            suffix="pivot"
            placeholder="The pivot table appears here"
          />
        </div>
      )}
    </div>
  );
};

export default CsvPivotTable;
