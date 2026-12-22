"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

import { columnKey, ColumnPicker } from "../_table/column-picker";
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
  applySpecs,
  initialSpecs,
  move,
  restyleName,
  type ColumnSpec,
  type NameStyle,
} from "./logic";

const STYLES = [
  { value: "", label: "Rename all…" },
  { value: "snake", label: "snake_case" },
  { value: "camel", label: "camelCase" },
  { value: "title", label: "Title Case" },
  { value: "lower", label: "lower case" },
  { value: "upper", label: "UPPER CASE" },
] as const;

const SAMPLE = `Order ID,Customer First Name,Customer Last Name,Mobile No,Email,City,State,Internal Notes
1001,Asha,Rao,98450 12345,asha@example.com,Bengaluru,Karnataka,VIP
1002,Ravi,Kumar,99000 11223,ravi@example.com,Chennai,Tamil Nadu,
1003,Neha,,98111 22334,neha@example.com,Delhi,Delhi,Check address`;

/** CSV column editor: choose, reorder, rename, merge and add columns. */
const CsvColumnEditor = () => {
  const source = useDataSource();
  const output = useCsvWriteOptions();
  const [hasHeader, setHasHeader] = useState(true);
  const [state, setState] = useState<{ key: string; specs: ColumnSpec[] }>({
    key: "",
    specs: [],
  });
  const [mergePick, setMergePick] = useState<number[]>([]);
  const [mergeSeparator, setMergeSeparator] = useState(" ");

  const text = useDeferredValue(source.text);
  const { parsed, table } = useCsvTable(text, hasHeader);
  const key = columnKey(table?.headers);
  const specs = useMemo(
    () =>
      state.key === key ? state.specs : initialSpecs(table?.headers ?? []),
    [state, key, table],
  );
  /** Replaces the column list. */
  const setSpecs = (next: ColumnSpec[]) => setState({ key, specs: next });
  /** Changes one column's settings. */
  const update = (id: number, change: Partial<ColumnSpec>) =>
    setSpecs(
      specs.map((spec) => (spec.id === id ? { ...spec, ...change } : spec)),
    );
  const nextId =
    specs.reduce((highest, spec) => Math.max(highest, spec.id), -1) + 1;

  const result = useMemo(
    () => table && applySpecs(table, specs),
    [table, specs],
  );
  const rows = useMemo(
    () =>
      result && (hasHeader ? [result.headers, ...result.rows] : result.rows),
    [result, hasHeader],
  );
  const headers = table?.headers ?? [];

  /** Adds a column that joins the picked columns. */
  const addMerge = () => {
    if (mergePick.length < 2) return;
    setSpecs([
      ...specs,
      {
        id: nextId,
        sources: mergePick,
        name: mergePick.map((index) => headers[index]).join(" + "),
        include: true,
        separator: mergeSeparator,
        skipEmpty: true,
      },
    ]);
    setMergePick([]);
  };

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
            <Checkbox
              label="First row is headers"
              checked={hasHeader}
              onChange={(event) => setHasHeader(event.target.checked)}
            />
            <InlineSelect
              label="Names"
              value=""
              options={STYLES}
              onChange={(style) =>
                style &&
                setSpecs(
                  specs.map((spec) => ({
                    ...spec,
                    name: restyleName(spec.name, style as NameStyle),
                  })),
                )
              }
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setSpecs(specs.map((spec) => ({ ...spec, include: true })))
              }
            >
              Include all
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setSpecs(specs.map((spec) => ({ ...spec, include: false })))
              }
            >
              Exclude all
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSpecs(initialSpecs(headers))}
            >
              <RotateCcw aria-hidden="true" />
              Start over
            </Button>
          </OptionBar>

          <ol
            className="divide-y divide-border rounded-lg border border-border"
            aria-label="Columns in the result"
          >
            {specs.map((spec, index) => (
              <li
                key={spec.id}
                className="flex flex-wrap items-center gap-2 px-3 py-2"
              >
                <Checkbox
                  label={
                    <span className="sr-only">
                      Include {spec.name || `column ${index + 1}`}
                    </span>
                  }
                  checked={spec.include}
                  onChange={(event) =>
                    update(spec.id, { include: event.target.checked })
                  }
                />
                <Input
                  aria-label={`Name of column ${index + 1}`}
                  value={spec.name}
                  onChange={(event) =>
                    update(spec.id, { name: event.target.value })
                  }
                  className="h-9 min-w-40 flex-1"
                  disabled={!spec.include}
                />
                <span className="min-w-0 basis-full truncate text-xs text-muted sm:max-w-64 sm:basis-auto">
                  {spec.sources.length === 0
                    ? "New empty column"
                    : spec.sources.length > 1
                      ? `Joins ${spec.sources.map((source) => headers[source]).join(" + ")}`
                      : spec.name !== headers[spec.sources[0]] &&
                        `was ${headers[spec.sources[0]]}`}
                </span>
                <div className="ml-auto flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Move ${spec.name} up`}
                    disabled={index === 0}
                    onClick={() => setSpecs(move(specs, index, -1))}
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Move ${spec.name} down`}
                    disabled={index === specs.length - 1}
                    onClick={() => setSpecs(move(specs, index, 1))}
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                  {spec.sources.length !== 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove ${spec.name}`}
                      onClick={() =>
                        setSpecs(specs.filter((entry) => entry.id !== spec.id))
                      }
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ol>

          <fieldset className="space-y-3 rounded-lg border border-border p-3">
            <legend className="px-1 text-sm font-medium">Add a column</legend>
            <ColumnPicker
              label="Join these columns into one"
              headers={headers}
              selected={mergePick}
              onChange={setMergePick}
            />
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted">Put between them</span>
                <Input
                  value={mergeSeparator}
                  onChange={(event) => setMergeSeparator(event.target.value)}
                  className="h-9 w-20 font-mono"
                  spellCheck={false}
                />
              </label>
              <Button
                size="sm"
                variant="secondary"
                onClick={addMerge}
                disabled={mergePick.length < 2}
              >
                <Plus aria-hidden="true" />
                Add joined column
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  setSpecs([
                    ...specs,
                    {
                      id: nextId,
                      sources: [],
                      name: "New column",
                      include: true,
                      separator: " ",
                      skipEmpty: true,
                    },
                  ])
                }
              >
                <Plus aria-hidden="true" />
                Add empty column
              </Button>
            </div>
          </fieldset>
        </>
      )}

      {result && table && (
        <StatusLine
          success={`${formatCount(result.headers.length)} ${result.headers.length === 1 ? "column" : "columns"} · ${formatCount(result.rows.length)} rows${
            specs.some((spec) => !spec.include)
              ? ` · ${formatCount(specs.filter((spec) => !spec.include).length)} left out`
              : ""
          }`}
        />
      )}

      {rows && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ResultPreview
            rows={rows}
            hasHeader={hasHeader}
            caption="Edited data"
          />
          <CsvOutput
            id="column-editor-output"
            rows={rows}
            inputDelimiter={parsed?.delimiter}
            options={output}
            fileName={source.file?.name}
            suffix="edited"
            placeholder="The edited CSV appears here"
          />
        </div>
      )}
    </div>
  );
};

export default CsvColumnEditor;
