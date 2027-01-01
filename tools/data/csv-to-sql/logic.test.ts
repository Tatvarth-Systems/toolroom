import { describe, expect, it } from "vitest";

import {
  csvToSql,
  inferSqlKind,
  quoteIdent,
  sqlString,
  sqlTypeName,
  tableNameFrom,
  type SqlOptions,
} from "./logic";

const options: SqlOptions = {
  dialect: "postgresql",
  table: "orders",
  hasHeader: true,
  createTable: true,
  dropTable: false,
  batch: 100,
  emptyAsNull: true,
  detectTypes: true,
};

const CSV =
  "id,customer,amount,paid,date,pin\n1,O'Brien,12.5,true,2026-01-31,011234\n2,,3,false,,560034";

describe("csvToSql", () => {
  it("reads true with a space, blank cells and codes with underscores", () => {
    const result = csvToSql(
      "id,paid,pin_code,account_no\n1, true,560001,11\n2,true ,560002,12\n3, ,560003,13",
      { ...options, emptyAsNull: false },
    );
    expect(result?.columns.map((column) => column.type)).toEqual([
      "INTEGER",
      "BOOLEAN",
      "TEXT",
      "TEXT",
    ]);
    expect(result?.output).toContain("(1, TRUE, '560001', '11')");
    expect(result?.output).toContain("(2, TRUE, '560002', '12')");
    expect(result?.output).toContain("(3, NULL, '560003', '13')");
  });

  it("keeps time zones, or keeps the text", () => {
    const csv = "at\n2026-01-31T10:15+0530\n2026-01-31 10:15:00Z";
    const sql = csvToSql(csv, options);
    expect(sql?.columns[0].type).toBe("TIMESTAMPTZ");
    expect(sql?.output).toContain("'2026-01-31T10:15:00+05:30'");
    expect(csvToSql(csv, { ...options, dialect: "mysql" })?.output).toContain(
      "'2026-01-31 10:15:00Z'",
    );
  });

  it("writes types that hold exponents and emoji, and names that differ", () => {
    const emoji = "😀".repeat(40);
    const sql = csvToSql(`Name,name,n\n${emoji},x,1e30`, {
      ...options,
      dialect: "sqlserver",
    });
    expect(sql?.columns).toEqual([
      { name: "Name", type: "NVARCHAR(100)" },
      { name: "name_2", type: "NVARCHAR(50)" },
      { name: "n", type: "FLOAT" },
    ]);
  });

  it("writes CREATE TABLE and a batched INSERT for PostgreSQL", () => {
    expect(csvToSql(CSV, options)?.output).toBe(
      [
        'CREATE TABLE "orders" (',
        '  "id" INTEGER,',
        '  "customer" TEXT,',
        '  "amount" NUMERIC(3, 1),',
        '  "paid" BOOLEAN,',
        '  "date" DATE,',
        '  "pin" TEXT',
        ");",
        "",
        'INSERT INTO "orders" ("id", "customer", "amount", "paid", "date", "pin") VALUES',
        "  (1, 'O''Brien', 12.5, TRUE, '2026-01-31', '011234'),",
        "  (2, NULL, 3, FALSE, NULL, '560034');",
        "",
      ].join("\n"),
    );
  });

  it("uses each dialect's quoting, types and booleans", () => {
    const mysql = csvToSql(CSV, { ...options, dialect: "mysql" })?.output ?? "";
    expect(mysql).toContain("CREATE TABLE `orders`");
    expect(mysql).toContain("`customer` VARCHAR(50)");
    expect(mysql).toContain("TRUE");
    const sqlite =
      csvToSql(CSV, { ...options, dialect: "sqlite" })?.output ?? "";
    expect(sqlite).toContain('"amount" REAL');
    expect(sqlite).toContain("(1, 'O''Brien', 12.5, 1,");
    const sqlserver =
      csvToSql(CSV, { ...options, dialect: "sqlserver" })?.output ?? "";
    expect(sqlserver).toContain("[paid] BIT");
    expect(sqlserver).toContain("N'O''Brien'");
  });

  it("splits rows into batches and caps SQL Server at 1,000", () => {
    const many = [
      "n",
      ...Array.from({ length: 2500 }, (_, i) => String(i)),
    ].join("\n");
    const count = (sql: string) => sql.split("INSERT INTO").length - 1;
    expect(
      count(csvToSql(many, { ...options, batch: 1000 })?.output ?? ""),
    ).toBe(3);
    expect(
      count(
        csvToSql(many, { ...options, dialect: "sqlserver", batch: 5000 })
          ?.output ?? "",
      ),
    ).toBe(3);
    expect(
      count(csvToSql("a\n1\n2", { ...options, batch: 1 })?.output ?? ""),
    ).toBe(2);
  });

  it("can drop the table first, skip CREATE TABLE and keep empty cells as empty strings", () => {
    const sql = csvToSql("a,b\n1,", {
      ...options,
      dropTable: true,
      createTable: false,
      emptyAsNull: false,
    })?.output;
    expect(sql).toBe(
      'DROP TABLE IF EXISTS "orders";\n\nINSERT INTO "orders" ("a", "b") VALUES\n  (1, \'\');\n',
    );
  });

  it("keeps code columns such as PIN and phone as text", () => {
    const result = csvToSql("pin,mobile,qty\n560001,9845012345,2", options);
    expect(result?.columns.map((column) => column.type)).toEqual([
      "TEXT",
      "TEXT",
      "INTEGER",
    ]);
    expect(result?.output).toContain("('560001', '9845012345', 2)");
  });

  it("names columns when there is no header and treats everything as text when asked", () => {
    const result = csvToSql("1,x", {
      ...options,
      hasHeader: false,
      detectTypes: false,
    });
    expect(result?.columns).toEqual([
      { name: "column_1", type: "TEXT" },
      { name: "column_2", type: "TEXT" },
    ]);
    expect(result?.output).toContain("('1', 'x')");
  });

  it("returns null for empty input", () => {
    expect(csvToSql(" ", options)).toBeNull();
  });
});

describe("helpers", () => {
  it("quotes identifiers and escapes strings safely", () => {
    expect(quoteIdent("a`b", "mysql")).toBe("`a``b`");
    expect(quoteIdent("a]b", "sqlserver")).toBe("[a]]b]");
    expect(quoteIdent('a"b', "postgresql")).toBe('"a""b"');
    expect(sqlString("C:\\path's", "mysql")).toBe("'C:\\\\path''s'");
    expect(sqlString("C:\\path", "postgresql")).toBe("'C:\\path'");
  });

  it("chooses big integers, decimals and timestamps", () => {
    expect(inferSqlKind(["3000000000"], true)).toEqual({
      kind: "integer",
      big: true,
    });
    expect(sqlTypeName(inferSqlKind(["-12.345", "100.5"], true), "mysql")).toBe(
      "DECIMAL(6, 3)",
    );
    expect(
      sqlTypeName(inferSqlKind(["2026-01-01T10:00:00"], true), "mysql"),
    ).toBe("DATETIME");
    expect(sqlTypeName({ kind: "text", length: 300 }, "mysql")).toBe("TEXT");
    expect(sqlTypeName({ kind: "text", length: 120 }, "sqlserver")).toBe(
      "NVARCHAR(150)",
    );
  });

  it("makes table names from file names", () => {
    expect(tableNameFrom("Orders Nov 2026.csv")).toBe("orders_nov_2026");
    expect(tableNameFrom(".csv")).toBe("imported_data");
  });
});
