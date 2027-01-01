import { failureAt, type CodeResult } from "../_kit/code-result";

export type SqlDialect =
  | "sql"
  | "postgresql"
  | "mysql"
  | "mariadb"
  | "sqlite"
  | "transactsql"
  | "plsql"
  | "bigquery"
  | "snowflake"
  | "redshift"
  | "spark"
  | "trino"
  | "duckdb";

/** Dialects where a backslash escapes the next character in an ordinary string. */
const BACKSLASH = new Set<SqlDialect>([
  "mysql",
  "mariadb",
  "bigquery",
  "snowflake",
  "spark",
]);
/** Dialects whose comments can hold other comments. */
const NESTED_COMMENTS = new Set<SqlDialect>([
  "postgresql",
  "transactsql",
  "duckdb",
]);
/** Dialects where # starts a comment. */
const HASH_COMMENTS = new Set<SqlDialect>(["mysql", "mariadb", "bigquery"]);
const PAIRS: Record<string, string> = {
  "[": "]",
  "(": ")",
  "{": "}",
  "<": ">",
};

/** Returns the end of a quoted piece whose quote is doubled to escape it, or -1. */
const quoteEnd = (
  text: string,
  start: number,
  quote: string,
  backslash: boolean,
): number => {
  for (let i = start; i < text.length; i++) {
    if (backslash && text[i] === "\\") i += 1;
    else if (text[i] === quote) {
      if (text[i + 1] !== quote) return i + 1;
      i += 1;
    }
  }
  return -1;
};

/** Puts SQL on as few lines as possible, removing comments but not optimizer hints or anything in quotes. */
export const minifySql = (
  text: string,
  dialect: SqlDialect,
): CodeResult<string> => {
  const mysql = dialect === "mysql" || dialect === "mariadb";
  let output = "";
  /** What separates the next piece from the last one. */
  let gap = "";
  let lastWasString = false;
  let i = 0;

  /** Adds a piece with the spacing it needs, and moves past it. */
  const add = (piece: string, end: number, isString = false) => {
    // Two strings only join up when a line break stands between them.
    const between = gap === "\n" && !(lastWasString && isString) ? " " : gap;
    const needed =
      between && !/[(,;\n]/.test(output.slice(-1)) && !/^[),;]/.test(piece);
    output += needed && output ? between + piece : piece;
    gap = "";
    lastWasString = isString;
    i = end;
  };
  /** Skips a comment, which still separates what stands on either side. */
  const skip = (end: number, lineBreak: boolean) => {
    gap = lineBreak || gap === "\n" ? "\n" : " ";
    i = end;
  };

  while (i < text.length) {
    const char = text[i];
    if (/\s/.test(char)) {
      const space = /\s+/y;
      space.lastIndex = i;
      const run = space.exec(text)![0];
      skip(i + run.length, run.includes("\n"));
      continue;
    }
    // GO in SQL Server and / in Oracle end a batch, and only on a line of their own.
    const lineStart = !text.slice(text.lastIndexOf("\n", i - 1) + 1, i).trim();
    const separator =
      lineStart &&
      (dialect === "transactsql"
        ? /^GO(?:[ \t]+\d+)?[ \t]*(?=\r?\n|$)/i
        : dialect === "plsql" && /^\/[ \t]*(?=\r?\n|$)/);
    const batch = separator && separator.exec(text.slice(i, i + 40))?.[0];
    if (batch) {
      output = `${output}${output && !output.endsWith("\n") ? "\n" : ""}${batch.trim()}\n`;
      gap = "";
      i += batch.length;
      continue;
    }
    // MySQL reads 5--1 as 5 - -1, so its comments need a space after the dashes.
    const dashes =
      text.startsWith("--", i) &&
      (!mysql || /^--(?:\s|$)/.test(text.slice(i, i + 3)));
    if (
      dashes ||
      (dialect === "snowflake" && text.startsWith("//", i)) ||
      (char === "#" && HASH_COMMENTS.has(dialect) && text[i + 1] !== "{")
    ) {
      const lineEnd = text.indexOf("\n", i);
      const end = lineEnd < 0 ? text.length : lineEnd;
      // Oracle also reads hints in this form, which would swallow the rest of the line.
      if (dialect === "plsql" && text[i + 2] === "+")
        add(`/*+ ${text.slice(i + 3, end).trim()} */`, end);
      else skip(end, true);
      continue;
    }
    if (text.startsWith("/*", i)) {
      let end = text.indexOf("*/", i + 2);
      if (NESTED_COMMENTS.has(dialect)) {
        const marks = /\/\*|\*\//g;
        marks.lastIndex = i;
        let depth = 0;
        end = -1;
        for (let mark = marks.exec(text); mark; mark = marks.exec(text)) {
          depth += mark[0] === "/*" ? 1 : -1;
          if (!depth) {
            end = mark.index;
            break;
          }
        }
      }
      if (end < 0) return failureAt(text, i, "This comment is never closed");
      if (
        text[i + 2] === "+" ||
        text[i + 2] === "!" ||
        /^\/\*M!/.test(text.slice(i, i + 4))
      )
        add(text.slice(i, end + 2), end + 2);
      else skip(end + 2, false);
      continue;
    }
    const oracle =
      dialect === "plsql" && /^n?q'(\S)/i.exec(text.slice(i, i + 4));
    if (oracle && !/\w$/.test(gap || output.slice(-1))) {
      const close = `${PAIRS[oracle[1]] ?? oracle[1]}'`;
      const end = text.indexOf(close, i + oracle[0].length);
      if (end < 0)
        return failureAt(text, i, "This text is missing its end quote");
      add(text.slice(i, end + 2), end + 2, true);
      continue;
    }
    const dollar =
      (dialect === "postgresql" ||
        dialect === "redshift" ||
        dialect === "duckdb" ||
        dialect === "snowflake") &&
      !/[\w$]/.test(gap || output.slice(-1)) &&
      /^\$(?:[A-Za-z_]\w*)?\$/.exec(text.slice(i, i + 66))?.[0];
    if (dollar) {
      const end = text.indexOf(dollar, i + dollar.length);
      if (end < 0)
        return failureAt(text, i, `This ${dollar} text is never closed`);
      add(text.slice(i, end + dollar.length), end + dollar.length, true);
      continue;
    }
    const triple =
      dialect === "bigquery" && /^(?:'''|""")/.exec(text.slice(i, i + 3))?.[0];
    if (triple) {
      let end = i + 3;
      while (end < text.length && !text.startsWith(triple, end))
        end += text[end] === "\\" ? 2 : 1;
      if (end >= text.length)
        return failureAt(text, i, "This text is missing its end quotes");
      add(text.slice(i, end + 3), end + 3, true);
      continue;
    }
    const bracket =
      char === "[" && (dialect === "transactsql" || dialect === "sqlite");
    if (char === "'" || char === '"' || char === "`" || bracket) {
      const escaped =
        char === "'" && /(?:^|\W)e$/i.test(gap ? "" : output.slice(-2));
      const end = quoteEnd(
        text,
        i + 1,
        bracket ? "]" : char,
        !bracket && char !== "`" && (BACKSLASH.has(dialect) || escaped),
      );
      if (end < 0)
        return failureAt(
          text,
          i,
          bracket
            ? "This [ is never closed"
            : "This text is missing its end quote",
        );
      add(text.slice(i, end), end, char === "'");
      continue;
    }
    const word = /^[\p{L}\p{N}_$@#]+/u.exec(text.slice(i, i + 200))?.[0];
    const piece = word ?? char;
    add(piece, i + piece.length);
  }
  return { ok: true, value: output.trimEnd() };
};
