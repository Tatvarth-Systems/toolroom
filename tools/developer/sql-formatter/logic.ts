import {
  bigquery,
  duckdb,
  formatDialect,
  mariadb,
  mysql,
  plsql,
  postgresql,
  redshift,
  snowflake,
  spark,
  sql,
  sqlite,
  transactsql,
  trino,
} from "sql-formatter";

import type { CodeResult } from "../_kit/code-result";
import type { Indent } from "../_kit/indent";
import { positionToLineColumn } from "../json-formatter/logic";
import type { SqlDialect } from "./minify";

export { minifySql } from "./minify";

const DIALECTS = {
  sql,
  postgresql,
  mysql,
  mariadb,
  sqlite,
  transactsql,
  plsql,
  bigquery,
  snowflake,
  redshift,
  spark,
  trino,
  duckdb,
} as const satisfies Record<SqlDialect, unknown>;

export type SqlOptions = {
  dialect: SqlDialect;
  keywordCase: "preserve" | "upper" | "lower";
  indent: Indent;
};

/** Placeholders that query templates use: {{ x }}, ${x}, #{x}, %(x)s and %s. */
const PLACEHOLDERS = [
  String.raw`\{\{[^{}]*\}\}`,
  String.raw`[$#]\{[^{}]*\}`,
  String.raw`%\(\w+\)s`,
  String.raw`%s\b`,
].map((regex) => ({ regex }));

/** Turns the library's long parser message into one sentence with a position. */
const readError = (message: string, text: string) => {
  const place = /at line (\d+) column (\d+)/.exec(message);
  const found =
    /Unexpected "([^"\n]{1,40})/.exec(message)?.[1].trim() ??
    /at token: (\S+)/.exec(message)?.[1];
  const atEnd = !found || found === "«EOF»";
  return {
    message: atEnd
      ? "The query ends too early. Look for a bracket that isn't closed"
      : `Unexpected ${found}. Check for a missing quote or bracket before it, or choose another dialect`,
    ...(place && !atEnd
      ? { line: Number(place[1]), column: Number(place[2]) }
      : positionToLineColumn(text, text.length)),
  };
};

/** Formats SQL for one database, or explains where it can't be read. */
export const formatSql = (
  text: string,
  options: SqlOptions,
): CodeResult<string> => {
  try {
    const output = formatDialect(text, {
      dialect: DIALECTS[options.dialect],
      keywordCase: options.keywordCase,
      tabWidth: options.indent === "4" ? 4 : 2,
      useTabs: options.indent === "tab",
      paramTypes: { custom: PLACEHOLDERS },
    });
    return { ok: true, value: `${output}\n` };
  } catch (error) {
    return {
      ok: false,
      error: readError(error instanceof Error ? error.message : "", text),
    };
  }
};
