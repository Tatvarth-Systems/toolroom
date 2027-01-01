"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";

import { columnKey, ColumnPicker } from "../_table/column-picker";
import { InlineSelect, OptionBar, StatusLine } from "../_table/controls";
import { parseCsv } from "../_table/csv";
import {
  CsvOutput,
  ResultPreview,
  useCsvWriteOptions,
} from "../_table/csv-output";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount } from "../_table/format";
import { toTable } from "../_table/table";
import { joinTables, suggestKeys, type JoinKind } from "./logic";

const ORDERS = `order_id,date,customer_id,amount
ORD-1001,2026-11-02,C-101,2450
ORD-1002,2026-11-02,C-102,899
ORD-1003,2026-11-03,C-105,1575
ORD-1004,2026-11-04,c-101,640
ORD-1005,2026-11-04,C-104,3120`;

const CUSTOMERS = `customer_id,name,city,phone
C-101,Priya Sharma,Pune,98450 12345
C-102,Arjun Mehta,Bengaluru,99000 11223
C-103,Lisa Fernandes,Panaji,98220 33445
C-104,Ravi Kumar,Chennai,94440 55667`;

const KIND_OPTIONS = [
  { value: "left", label: "Keep every row of A (VLOOKUP)" },
  { value: "inner", label: "Only rows in both" },
  { value: "full", label: "Every row of A and B" },
  { value: "left-only", label: "Rows of A with no match in B" },
  { value: "right-only", label: "Rows of B with no match in A" },
] as const satisfies readonly { value: JoinKind; label: string }[];

/** Reads a pasted or opened CSV as a table with a header row. */
const useTable = (text: string) =>
  useMemo(() => {
    if (!text.trim()) return null;
    const parsed = parseCsv(text);
    return { delimiter: parsed.delimiter, table: toTable(parsed.rows, true) };
  }, [text]);

/** CSV join: matches two files on a key column and brings columns from one into the other, like VLOOKUP. */
const CsvJoin = () => {
  const left = useDataSource();
  const right = useDataSource();
  const [kind, setKind] = useState<JoinKind>("left");
  const [ignoreCase, setIgnoreCase] = useState(true);
  const [matches, setMatches] = useState<"first" | "all">("first");
  const [flag, setFlag] = useState(false);
  const output = useCsvWriteOptions();

  const a = useTable(useDeferredValue(left.text));
  const b = useTable(useDeferredValue(right.text));
  const pairKey = `${columnKey(a?.table.headers)}\u0002${columnKey(b?.table.headers)}`;
  const suggested = useMemo(
    () => (a && b ? suggestKeys(a.table.headers, b.table.headers) : null),
    [a, b],
  );
  const [chosen, setChosen] = useState<{
    key: string;
    leftKey?: number;
    rightKey?: number;
    columns: number[];
  }>({ key: "", columns: [] });
  const choice =
    chosen.key === pairKey ? chosen : { key: pairKey, columns: [] as number[] };
  const leftKey = choice.leftKey ?? suggested?.leftKey ?? 0;
  const rightKey = choice.rightKey ?? suggested?.rightKey ?? 0;

  const result = useMemo(
    () =>
      a && b
        ? joinTables(a.table, b.table, {
            leftKey,
            rightKey,
            kind,
            ignoreCase,
            rightColumns: choice.columns.length ? choice.columns : null,
            matches,
            flag,
            rightName: "B",
          })
        : null,
    [a, b, leftKey, rightKey, kind, ignoreCase, choice.columns, matches, flag],
  );
  const rows = useMemo(
    () => result && [result.headers, ...result.rows],
    [result],
  );
  /** Lists a table's columns for a key choice. */
  const options = (headers: readonly string[]) =>
    headers.map((header, index) => ({
      value: String(index),
      label: header || `Column ${index + 1}`,
    }));
  const keyName = (headers: readonly string[], index: number) =>
    `“${headers[index] || `Column ${index + 1}`}”`;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={left}
          label="File A: the main list"
          accept=".csv,.tsv,.txt,text/csv,text/plain"
          placeholder="Paste the file you want to add columns to, such as orders"
          sample={ORDERS}
          compact
        />
        <DataInput
          source={right}
          label="File B: the lookup list"
          accept=".csv,.tsv,.txt,text/csv,text/plain"
          placeholder="Paste the file to look values up in, such as customers"
          sample={CUSTOMERS}
          compact
        />
      </div>

      {a && b && (
        <div className="space-y-4 rounded-lg border border-border p-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <InlineSelect
              label="Match A's"
              value={String(leftKey)}
              options={options(a.table.headers)}
              onChange={(value) =>
                setChosen({ ...choice, leftKey: Number(value), rightKey })
              }
            />
            <InlineSelect
              label="with B's"
              value={String(rightKey)}
              options={options(b.table.headers)}
              onChange={(value) =>
                setChosen({ ...choice, leftKey, rightKey: Number(value) })
              }
            />
            <InlineSelect
              label="Result"
              value={kind}
              options={KIND_OPTIONS}
              onChange={setKind}
            />
          </div>
          {kind !== "left-only" && kind !== "right-only" && (
            <ColumnPicker
              label="Columns to bring from B"
              headers={b.table.headers}
              selected={choice.columns}
              onChange={(columns) =>
                setChosen({ ...choice, leftKey, rightKey, columns })
              }
              noneLabel="All except the key"
            />
          )}
          <OptionBar>
            <Checkbox
              label="Ignore upper / lower case"
              checked={ignoreCase}
              onChange={(event) => setIgnoreCase(event.target.checked)}
            />
            {kind !== "left-only" && kind !== "right-only" && (
              <>
                {kind !== "full" && (
                  <SegmentedControl
                    label="When B has the key more than once"
                    value={matches}
                    options={[
                      { value: "first", label: "First match" },
                      { value: "all", label: "Every match" },
                    ]}
                    onChange={setMatches}
                  />
                )}
                <Checkbox
                  label="Add a Found in B column"
                  checked={flag}
                  onChange={(event) => setFlag(event.target.checked)}
                />
              </>
            )}
          </OptionBar>
        </div>
      )}

      {result && a && b && (
        <StatusLine
          success={`${formatCount(result.stats.matched)} of ${formatCount(a.table.rows.length)} ${a.table.rows.length === 1 ? "row" : "rows"} of A matched on ${keyName(a.table.headers, leftKey)} · ${formatCount(result.stats.leftUnmatched)} without a match · ${formatCount(result.stats.rightUnmatched)} ${result.stats.rightUnmatched === 1 ? "row" : "rows"} of B unused${
            result.stats.duplicateKeys
              ? ` · ${formatCount(result.stats.duplicateKeys)} ${result.stats.duplicateKeys === 1 ? "key appears" : "keys appear"} more than once in B`
              : ""
          }`}
        />
      )}

      {rows && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ResultPreview
            rows={rows}
            hasHeader
            caption={`${formatCount(rows.length - 1)} rows`}
          />
          <CsvOutput
            id="join-output"
            rows={rows}
            inputDelimiter={a?.delimiter}
            options={output}
            fileName={left.file?.name}
            suffix="joined"
            placeholder="The joined file appears here"
          />
        </div>
      )}
    </div>
  );
};

export default CsvJoin;
