import { describe, expect, it } from "vitest";

import { formatSql, minifySql, type SqlOptions } from "./logic";
import type { SqlDialect } from "./minify";

/** Formats SQL with capital keywords and returns the result, or the error with its position. */
const format = (text: string, options: Partial<SqlOptions> = {}) => {
  const result = formatSql(text, {
    dialect: "postgresql",
    keywordCase: "upper",
    indent: "2",
    ...options,
  });
  return result.ok
    ? result.value
    : `${result.error.message} @${result.error.line}:${result.error.column}`;
};

/** Minifies SQL and returns the result, or the error message. */
const minify = (text: string, dialect: SqlDialect = "sql") => {
  const result = minifySql(text, dialect);
  return result.ok ? result.value : result.error.message;
};

describe("formatSql", () => {
  it("puts clauses on their own lines", () => {
    expect(
      format(
        "select id,name from users where active=true and age>18 order by name",
      ),
    ).toBe(
      "SELECT\n  id,\n  name\nFROM\n  users\nWHERE\n  active = TRUE\n  AND age > 18\nORDER BY\n  name\n",
    );
  });

  it("keeps placeholders from code and templates", () => {
    const output = format(
      "select * from t where a=:a and b=$1 and c={{ c }} and d=${d} and e=%(e)s and f=%s",
    );
    for (const part of [":a", "$1", "{{ c }}", "${d}", "%(e)s", "%s"])
      expect(output).toContain(part);
    expect(
      format("select * from t where a=#{id} and b=?", { dialect: "mysql" }),
    ).toContain("a = #{id}");
    // The remainder operator still works.
    expect(format("select a%s2 from t")).toContain("%");
  });

  it("explains errors with a position", () => {
    expect(format("select 'abc from t")).toMatch(
      /^Unexpected 'abc from.* @1:8$/,
    );
    expect(format("select (a from t")).toMatch(/ends too early/);
    expect(format("select (a from t; select 1")).toMatch(
      /Unexpected ;.* @1:17$/,
    );
  });

  it("formats in every dialect", () => {
    for (const dialect of [
      "sql",
      "postgresql",
      "mysql",
      "mariadb",
      "sqlite",
      "transactsql",
      "plsql",
      "bigquery",
      "snowflake",
      "redshift",
      "spark",
      "trino",
      "duckdb",
    ] as const)
      expect(format("select a from b", { dialect, indent: "tab" })).toBe(
        "SELECT\n\ta\nFROM\n\tb\n",
      );
  });
});

describe("minifySql", () => {
  it("removes comments and spacing outside quotes", () => {
    expect(
      minify(
        "SELECT a, -- first\n  b /* second */\nFROM  t\nWHERE x IN ( 1, 2 )\n  AND y = 'a  -- b' ;\n",
      ),
    ).toBe("SELECT a,b FROM t WHERE x IN (1,2) AND y = 'a  -- b';");
    expect(minify('SELECT/**/a FROM "my  table"')).toBe(
      'SELECT a FROM "my  table"',
    );
  });

  it("follows each dialect's rules for quotes and comments", () => {
    expect(minify("SELECT 'it\\'s  -- x', 5--1 # c\nFROM t", "mysql")).toBe(
      "SELECT 'it\\'s  -- x',5--1 FROM t",
    );
    expect(minify("SELECT [a  b]\nFROM t", "transactsql")).toBe(
      "SELECT [a  b] FROM t",
    );
    expect(
      minify(
        "SELECT $$a  -- b$$, $x$ c  $x$, a #> b /* a /* b */ c */ + 1",
        "postgresql",
      ),
    ).toBe("SELECT $$a  -- b$$,$x$ c  $x$,a #> b + 1");
    expect(minify("SELECT E'a\\'  b',  1", "postgresql")).toBe(
      "SELECT E'a\\'  b',1",
    );
    expect(minify("SELECT q'[it's  ok]'  x", "plsql")).toBe(
      "SELECT q'[it's  ok]' x",
    );
    expect(minify("SELECT * FROM t WHERE a = #{id}  AND b", "mysql")).toBe(
      "SELECT * FROM t WHERE a = #{id} AND b",
    );
  });

  it("keeps hints, batch separators and strings split over lines", () => {
    expect(minify("SELECT /*+ INDEX(t i) */  a", "plsql")).toBe(
      "SELECT /*+ INDEX(t i) */ a",
    );
    expect(minify("SELECT 1\nGO\nSELECT 2\ngo 5\n", "transactsql")).toBe(
      "SELECT 1\nGO\nSELECT 2\ngo 5",
    );
    expect(minify("BEGIN x; END;\n/\nSELECT 1", "plsql")).toBe(
      "BEGIN x;END;\n/\nSELECT 1",
    );
    expect(minify("SELECT 'a'\n  'b'")).toBe("SELECT 'a'\n'b'");
  });

  it("handles comments and quotes that only some databases have", () => {
    expect(minify("SELECT 1 /* a /* b */ c */, 2", "transactsql")).toBe(
      "SELECT 1,2",
    );
    expect(minify("SELECT 1 // one\n, 2", "snowflake")).toBe("SELECT 1,2");
    expect(minify("SELECT --+ INDEX(t i)\n a FROM t", "plsql")).toBe(
      "SELECT /*+ INDEX(t i) */ a FROM t",
    );
    expect(minify("SELECT '''it's  ok''',  1", "bigquery")).toBe(
      "SELECT '''it's  ok''',1",
    );
    expect(minify("SELECT 1 /*M! + 1 */", "mariadb")).toContain("/*M! + 1 */");
  });

  it("points at quotes and comments that aren't closed", () => {
    expect(minify("SELECT 'a")).toContain("end quote");
    expect(minify("SELECT /* a")).toContain("never closed");
  });
});
