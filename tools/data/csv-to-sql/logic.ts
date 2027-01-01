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
  | { kind: "float" }
  | { kind: "boolean" }
  | {
      kind: "date";
      time: boolean;
      /** Every value names its time zone. */
      zone?: boolean;
      /** Some value has fractions of a second. */
      fraction?: boolean;
    }
  | { kind: "text"; length: number };

export type SqlResult = {
  output: string;
  rows: number;
  columns: { name: string; type: string }[];
};

const ZONE = /(?:Z|[+-]\d{2}:?\d{2})$/;
/** Tells whether an ISO date-time ends in a time zone. */
const hasZone = (value: string) => value.length > 10 && ZONE.test(value);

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
  dialect: Dialect = "postgresql",
): SqlKind => {
  const filled = values.map((value) => value.trim()).filter(Boolean);
  // SQL Server counts an emoji as two characters, as JavaScript does.
  const longest = values.reduce((max, value) => Math.max(max, value.length), 0);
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
      if (/e/i.test(value)) return { kind: "float" };
      const [int, fraction = ""] = value.replace("-", "").split(".");
      whole = Math.max(whole, int.length);
      scale = Math.max(scale, fraction.length);
    }
    return { kind: "decimal", precision: Math.min(38, whole + scale), scale };
  }
  if (type === "boolean") return { kind: "boolean" };
  if (type === "date" && filled.every(isIsoDate)) {
    const zoned = filled.filter(hasZone).length;
    const zones = dialect === "postgresql" || dialect === "sqlserver";
    // A time zone may not get lost: where no column type keeps it, the values stay text.
    if (zoned && !(zones && zoned === filled.length))
      return { kind: "text", length: longest };
    return {
      kind: "date",
      time: filled.some((value) => value.length > 10),
      ...(zoned && { zone: true }),
      ...(filled.some((value) => value.includes(".")) && { fraction: true }),
    };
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
    case "float":
      if (dialect === "sqlite") return "REAL";
      if (dialect === "sqlserver") return "FLOAT";
      return dialect === "mysql" ? "DOUBLE" : "DOUBLE PRECISION";
    case "boolean":
      if (dialect === "sqlite") return "INTEGER";
      return dialect === "sqlserver" ? "BIT" : "BOOLEAN";
    case "date":
      if (!kind.time) return dialect === "sqlite" ? "TEXT" : "DATE";
      if (dialect === "mysql")
        return kind.fraction ? "DATETIME(6)" : "DATETIME";
      if (dialect === "sqlserver")
        return kind.zone ? "DATETIMEOFFSET" : "DATETIME2";
      if (dialect === "sqlite") return "TEXT";
      return kind.zone ? "TIMESTAMPTZ" : "TIMESTAMP";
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
  const { dialect } = options;
  if (kind.kind === "text")
    return value === "" && options.emptyAsNull
      ? "NULL"
      : sqlString(value, dialect);
  // Only a text column can hold an empty string, so a blank cell of any other type is always NULL.
  const text = value.trim();
  if (text === "") return "NULL";
  if (kind.kind === "boolean") {
    const truth = text.toLowerCase() === "true";
    if (dialect === "sqlite" || dialect === "sqlserver")
      return truth ? "1" : "0";
    return truth ? "TRUE" : "FALSE";
  }
  if (kind.kind !== "date") return text;
  if (!kind.zone) return sqlString(text.replace("T", " "), dialect);
  // SQL Server wants the seconds, a T and a colon in the offset.
  const [, date, time, seconds = ":00", zone] =
    /^(.{10})[T ](\d{2}:\d{2})(:[\d.]+)?(.*)$/.exec(text) ?? [];
  return sqlString(
    `${date}T${time}${seconds}${zone.replace(/^([+-]\d{2})(\d{2})$/, "$1:$2")}`,
    dialect,
  );
};

/** Numbers column names that differ only in capitals, which MySQL, SQLite and SQL Server take for the same. */
const distinctNames = (names: readonly string[]): string[] => {
  const taken = new Set<string>();
  return names.map((name) => {
    let unique = name;
    for (let count = 2; taken.has(unique.toLowerCase()); count += 1)
      unique = `${name}_${count}`;
    taken.add(unique.toLowerCase());
    return unique;
  });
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
    ? distinctNames(table.headers)
    : table.headers.map((_, index) => `column_${index + 1}`);
  const kinds = names.map((name, column) =>
    inferSqlKind(
      table.rows.map((row) => row[column]),
      options.detectTypes && !CODE_COLUMN.test(name.replace(/[_-]+/g, " ")),
      options.dialect,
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
