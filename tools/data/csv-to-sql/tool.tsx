"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

import { InlineSelect, OptionBar, StatusLine } from "../_table/controls";
import { DataInput, useDataSource } from "../_table/data-input";
import { formatCount } from "../_table/format";
import { OutputPanel } from "../_table/output-panel";
import { ORDERS_CSV } from "../_table/samples";
import { csvToSql, tableNameFrom, type Dialect } from "./logic";

const DIALECTS = [
  { value: "mysql", label: "MySQL / MariaDB" },
  { value: "postgresql", label: "PostgreSQL" },
  { value: "sqlite", label: "SQLite" },
  { value: "sqlserver", label: "SQL Server" },
] as const satisfies readonly { value: Dialect; label: string }[];

const BATCHES = [
  { value: "1", label: "1 row" },
  { value: "100", label: "100 rows" },
  { value: "500", label: "500 rows" },
  { value: "1000", label: "1,000 rows" },
] as const;

/** CSV to SQL converter: builds CREATE TABLE and INSERT statements for the chosen database. */
const CsvToSql = () => {
  const source = useDataSource();
  const [dialect, setDialect] = useState<Dialect>("mysql");
  const [table, setTable] = useState("");
  const [hasHeader, setHasHeader] = useState(true);
  const [createTable, setCreateTable] = useState(true);
  const [dropTable, setDropTable] = useState(false);
  const [batch, setBatch] = useState("100");
  const [emptyAsNull, setEmptyAsNull] = useState(true);
  const [detectTypes, setDetectTypes] = useState(true);

  const text = useDeferredValue(source.text);
  const tableName =
    table.trim() || (source.file ? tableNameFrom(source.file.name) : "orders");
  const result = useMemo(
    () =>
      csvToSql(text, {
        dialect,
        table: tableName,
        hasHeader,
        createTable,
        dropTable,
        batch: Number(batch),
        emptyAsNull,
        detectTypes,
      }),
    [
      text,
      dialect,
      tableName,
      hasHeader,
      createTable,
      dropTable,
      batch,
      emptyAsNull,
      detectTypes,
    ],
  );

  return (
    <div className="space-y-4">
      <OptionBar>
        <InlineSelect
          label="Database"
          value={dialect}
          options={DIALECTS}
          onChange={setDialect}
        />
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted">Table</span>
          <Input
            value={table}
            onChange={(event) => setTable(event.target.value)}
            placeholder={tableName}
            className="h-9 w-40 font-mono"
            spellCheck={false}
          />
        </label>
        <InlineSelect
          label="Rows per INSERT"
          value={batch}
          options={BATCHES}
          onChange={setBatch}
        />
      </OptionBar>
      <OptionBar>
        <Checkbox
          label="First row is headers"
          checked={hasHeader}
          onChange={(event) => setHasHeader(event.target.checked)}
        />
        <Checkbox
          label="CREATE TABLE"
          checked={createTable}
          onChange={(event) => setCreateTable(event.target.checked)}
        />
        <Checkbox
          label="DROP TABLE first"
          checked={dropTable}
          onChange={(event) => setDropTable(event.target.checked)}
        />
        <Checkbox
          label="Empty cells as NULL"
          checked={emptyAsNull}
          onChange={(event) => setEmptyAsNull(event.target.checked)}
        />
        <Checkbox
          label="Detect number, date and boolean columns"
          checked={detectTypes}
          onChange={(event) => setDetectTypes(event.target.checked)}
        />
      </OptionBar>

      <div className="grid gap-4 lg:grid-cols-2">
        <DataInput
          source={source}
          label="CSV input"
          accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
          placeholder={"Paste CSV here or drop a file, e.g.\nid,name\n1,Asha"}
          sample={ORDERS_CSV}
        />
        <OutputPanel
          id="csv-to-sql-output"
          label="SQL"
          value={result?.output ?? ""}
          filename={`${tableName}.sql`}
          mime="application/sql"
          placeholder="CREATE TABLE and INSERT statements appear here"
        />
      </div>

      <StatusLine
        success={
          result
            ? `${formatCount(result.rows)} rows · columns: ${result.columns.map((column) => `${column.name} ${column.type}`).join(", ")}`
            : undefined
        }
      />
    </div>
  );
};

export default CsvToSql;
