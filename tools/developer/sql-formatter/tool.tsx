"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { SegmentedControl } from "@/components/ui/segmented-control";
import { InlineSelect } from "@/tools/data/_table/controls";
import { useDataSource } from "@/tools/data/_table/data-input";
import { useBrowserModule } from "@/tools/data/_table/use-browser-module";

import { describeSavings } from "../_kit/code-result";
import { CodeTool } from "../_kit/code-tool";
import { INDENTS, type Indent } from "../_kit/indent";
import { byteSize } from "../json-formatter/logic";
import type { SqlOptions } from "./logic";
import type { SqlDialect } from "./minify";

/** Loads the SQL library in the browser only, so the server bundle never carries it. */
const loadLogic = () => (import.meta.env.SSR ? null : import("./logic"));

const MODES = [
  { value: "format", label: "Format" },
  { value: "minify", label: "Minify" },
] as const;

const DIALECTS = [
  { value: "sql", label: "Standard SQL" },
  { value: "postgresql", label: "PostgreSQL" },
  { value: "mysql", label: "MySQL" },
  { value: "mariadb", label: "MariaDB" },
  { value: "sqlite", label: "SQLite" },
  { value: "transactsql", label: "SQL Server (T-SQL)" },
  { value: "plsql", label: "Oracle (PL/SQL)" },
  { value: "bigquery", label: "BigQuery" },
  { value: "snowflake", label: "Snowflake" },
  { value: "redshift", label: "Amazon Redshift" },
  { value: "spark", label: "Spark SQL" },
  { value: "trino", label: "Trino / Presto" },
  { value: "duckdb", label: "DuckDB" },
] as const satisfies readonly { value: SqlDialect; label: string }[];

const CASES = [
  { value: "upper", label: "CAPITALS" },
  { value: "lower", label: "lowercase" },
  { value: "preserve", label: "As written" },
] as const satisfies readonly {
  value: SqlOptions["keywordCase"];
  label: string;
}[];

const SAMPLE = `select c.name, count(o.id) as orders, sum(o.total) as spent -- this year only
from customers c left join orders o on o.customer_id = c.id and o.created_at >= '2026-01-01'
where c.city in ('Pune','Mumbai') and c.active = true group by c.name having sum(o.total) > 5000 order by spent desc limit 20;`;

/** SQL formatter and minifier for thirteen databases. */
const SqlFormatter = () => {
  const source = useDataSource();
  const [mode, setMode] = useState<"format" | "minify">("format");
  const [dialect, setDialect] = useState<SqlDialect>("sql");
  const [keywordCase, setKeywordCase] =
    useState<SqlOptions["keywordCase"]>("upper");
  const [indent, setIndent] = useState<Indent>("2");

  const logic = useBrowserModule(loadLogic);
  const text = useDeferredValue(source.text);
  const result = useMemo(
    () =>
      logic && text.trim()
        ? mode === "format"
          ? logic.formatSql(text, { dialect, keywordCase, indent })
          : logic.minifySql(text, dialect)
        : undefined,
    [logic, text, mode, dialect, keywordCase, indent],
  );
  const output = result?.ok ? result.value : "";

  return (
    <CodeTool
      source={source}
      options={
        <>
          <SegmentedControl
            label="Mode"
            options={MODES}
            value={mode}
            onChange={setMode}
          />
          <InlineSelect
            label="Database"
            value={dialect}
            options={DIALECTS}
            onChange={setDialect}
          />
          {mode === "format" && (
            <>
              <InlineSelect
                label="Keywords"
                value={keywordCase}
                options={CASES}
                onChange={setKeywordCase}
              />
              <InlineSelect
                label="Indent"
                value={indent}
                options={INDENTS}
                onChange={setIndent}
              />
            </>
          )}
        </>
      }
      input={{
        label: "SQL input",
        accept: ".sql,.ddl,text/plain",
        placeholder: "Paste a query here or drop a .sql file",
        sample: SAMPLE,
      }}
      output={{
        label: mode === "format" ? "Formatted SQL" : "Minified SQL",
        value: output,
        extension: "sql",
        mime: "application/sql",
        placeholder: "The result appears here",
        name: "query",
      }}
      error={result && !result.ok ? result.error : undefined}
      success={
        output && mode === "minify"
          ? describeSavings(byteSize(text), byteSize(output))
          : undefined
      }
    />
  );
};

export default SqlFormatter;
