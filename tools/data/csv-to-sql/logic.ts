import { parseCsv } from "../_table/csv";
import {
  inferColumnType,
  isIsoDate,
  isStrictNumber,
  toTable,
} from "../_table/table";

export type Dialect = "mysql" | "postgresql" | "sqlite" | "sqlserver";

export type SqlOptions = {
  dialect: Dialect;
  table: string;
  hasHeader: boolean;
  createTable: boolean;
  dropTable: boolean;
  /** Rows per INSERT statement. */
  batch: number;
  emptyAsNull: boolean;
  /** Picks number, boolean and date column types; off makes every column text. */
  detectTypes: boolean;
};

/** The SQL kind of a column, before it is spelled in a dialect. */
export type SqlKind =
  | { kind: "integer"; big: boolean }
  | { kind: "decimal"; precision: number; scale: number }
  | { kind: "boolean" }
  | { kind: "date"; time: boolean }
  | { kind: "text"; length: number };

export type SqlResult = {
  output: string;
  rows: number;
  columns: { name: string; type: string }[];
};

/** SQL Server accepts at most 1,000 rows in one VALUES list. */
const SQLSERVER_MAX_ROWS = 1000;
const INT_MAX = 2_147_483_647;
/** Headers of columns that hold codes rather than quantities, kept as text so leading zeros and formatting survive. */
const CODE_COLUMN =
  /phone|mobile|\btel\b|\bpin\b|pin ?code|\bzip\b|post ?code|postal|aadhaar|\bpan\b|gstin|ifsc|account ?(?:no|number)/i;

/** Quotes a table or column name the way the dialect expects. */
export const quoteIdent = (name: string, dialect: Dialect): string => {
  if (dialect === "mysql") return `\`${name.replaceAll("`", "``")}\``;
  if (dialect === "sqlserver") return `[${name.replaceAll("]", "]]")}]`;
  return `"${name.replaceAll('"', '""')}"`;
};

/** Writes text as a SQL string literal, escaping what the dialect needs. */
export const sqlString = (value: string, dialect: Dialect): string => {
  const escaped = value.replaceAll("'", "''");
  if (dialect === "mysql") return `'${escaped.replaceAll("\\", "\\\\")}'`;
  if (dialect === "sqlserver") return `N'${escaped}'`;
  return `'${escaped}'`;
};

/** Works out the narrowest SQL kind that fits every non-empty value in a column. */
export const inferSqlKind = (
  values: readonly string[],
  detectTypes: boolean,
): SqlKind => {
  const filled = values.filter((value) => value !== "");
  const longest = filled.reduce(
    (max, value) => Math.max(max, [...value].length),
    0,
  );
  if (!detectTypes) return { kind: "text", length: longest };
  const type = inferColumnType(filled);
  if (type === "number" && filled.every(isStrictNumber)) {
    if (filled.every((value) => /^-?\d+$/.test(value))) {
      return {
        kind: "integer",
        big: filled.some((value) => Math.abs(Number(value)) > INT_MAX),
      };
    }
    let whole = 1;
    let scale = 0;
    for (const value of filled) {
      if (/e/i.test(value))
        return { kind: "decimal", precision: 38, scale: 10 };
      const [int, fraction = ""] = value.replace("-", "").split(".");
      whole = Math.max(whole, int.length);
      scale = Math.max(scale, fraction.length);
    }
    return { kind: "decimal", precision: Math.min(38, whole + scale), scale };
  }
  if (type === "boolean") return { kind: "boolean" };
  if (type === "date" && filled.every(isIsoDate)) {
    return { kind: "date", time: filled.some((value) => value.length > 10) };
  }
  return { kind: "text", length: longest };
};

/** Spells a column kind in the dialect's type names. */
export const sqlTypeName = (kind: SqlKind, dialect: Dialect): string => {
  switch (kind.kind) {
    case "integer":
      if (dialect === "sqlite") return "INTEGER";
      return kind.big ? "BIGINT" : "INTEGER";
    case "decimal":
      if (dialect === "sqlite") return "REAL";
      return `${dialect === "postgresql" ? "NUMERIC" : "DECIMAL"}(${kind.precision}, ${kind.scale})`;
    case "boolean":
      if (dialect === "sqlite") return "INTEGER";
      return dialect === "sqlserver" ? "BIT" : "BOOLEAN";
    case "date":
      if (!kind.time) return dialect === "sqlite" ? "TEXT" : "DATE";
      if (dialect === "mysql") return "DATETIME";
      if (dialect === "sqlserver") return "DATETIME2";
      return dialect === "sqlite" ? "TEXT" : "TIMESTAMP";
    case "text": {
      if (dialect === "postgresql" || dialect === "sqlite") return "TEXT";
      const length = Math.max(1, kind.length);
      if (dialect === "sqlserver")
        return length > 4000
          ? "NVARCHAR(MAX)"
          : `NVARCHAR(${Math.ceil(length / 50) * 50})`;
      return length > 255 ? "TEXT" : `VARCHAR(${length <= 50 ? 50 : 255})`;
    }
  }
};

/** Writes one value as a SQL literal that suits its column. */
const literal = (value: string, kind: SqlKind, options: SqlOptions): string => {
  if (value === "" && options.emptyAsNull) return "NULL";
  if (value !== "" && (kind.kind === "integer" || kind.kind === "decimal"))
    return value;
  if (value !== "" && kind.kind === "boolean") {
    const truth = value.toLowerCase() === "true";
    if (options.dialect === "sqlite" || options.dialect === "sqlserver")
      return truth ? "1" : "0";
    return truth ? "TRUE" : "FALSE";
  }
  if (value !== "" && kind.kind === "date")
    return sqlString(
      value.replace("T", " ").replace(/Z$/, ""),
      options.dialect,
    );
  return sqlString(value, options.dialect);
};

/** Makes a usable table name from a file name, e.g. "Orders Nov 2026.csv" → "orders_nov_2026". */
export const tableNameFrom = (fileName: string): string =>
  fileName
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "_")
    .replace(/^_+|_+$/g, "") || "imported_data";

/** Converts CSV text into CREATE TABLE and INSERT statements; returns null for empty input. */
export const csvToSql = (
  text: string,
  options: SqlOptions,
): SqlResult | null => {
  if (!text.trim()) return null;
  const table = toTable(parseCsv(text).rows, options.hasHeader);
  const names = options.hasHeader
    ? table.headers
    : table.headers.map((_, index) => `column_${index + 1}`);
  const kinds = names.map((name, column) =>
    inferSqlKind(
      table.rows.map((row) => row[column]),
      options.detectTypes && !CODE_COLUMN.test(name),
    ),
  );
  const tableName = quoteIdent(
    options.table.trim() || "imported_data",
    options.dialect,
  );
  const columnList = names
    .map((name) => quoteIdent(name, options.dialect))
    .join(", ");
  const statements: string[] = [];

  if (options.dropTable) statements.push(`DROP TABLE IF EXISTS ${tableName};`);
  if (options.createTable) {
    const columns = names.map(
      (name, index) =>
        `  ${quoteIdent(name, options.dialect)} ${sqlTypeName(kinds[index], options.dialect)}`,
    );
    statements.push(`CREATE TABLE ${tableName} (\n${columns.join(",\n")}\n);`);
  }

  const batch = Math.max(
    1,
    options.dialect === "sqlserver"
      ? Math.min(options.batch, SQLSERVER_MAX_ROWS)
      : options.batch,
  );
  for (let start = 0; start < table.rows.length; start += batch) {
    const values = table.rows
      .slice(start, start + batch)
      .map(
        (row) =>
          `  (${row.map((value, index) => literal(value, kinds[index], options)).join(", ")})`,
      );
    statements.push(
      `INSERT INTO ${tableName} (${columnList}) VALUES\n${values.join(",\n")};`,
    );
  }

  return {
    output: `${statements.join("\n\n")}\n`,
    rows: table.rows.length,
    columns: names.map((name, index) => ({
      name,
      type: sqlTypeName(kinds[index], options.dialect),
    })),
  };
};
