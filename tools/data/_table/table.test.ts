import { describe, expect, it } from "vitest";

import {
  coerceCell,
  inferColumnType,
  isIsoDate,
  isStrictNumber,
  parseLooseNumber,
  sortRowIndexes,
  toTable,
  uniqueHeaders,
} from "./table";

describe("uniqueHeaders", () => {
  it("names blank columns and numbers repeats", () => {
    expect(uniqueHeaders(["id", "", "id", " name "], 5)).toEqual([
      "id",
      "Column 2",
      "id_2",
      "name",
      "Column 5",
    ]);
  });

  it("never makes a name that is already there", () => {
    expect(uniqueHeaders(["a", "a", "a_2", "a"], 4)).toEqual([
      "a",
      "a_3",
      "a_2",
      "a_4",
    ]);
  });
});

describe("toTable", () => {
  it("uses the first row as headers and pads short rows", () => {
    expect(toTable([["a", "b"], ["1"], ["2", "3", "4"]], true)).toEqual({
      headers: ["a", "b", "Column 3"],
      rows: [
        ["1", "", ""],
        ["2", "3", "4"],
      ],
    });
  });

  it("numbers the columns when there is no header row", () => {
    expect(toTable([["x", "y"]], false)).toEqual({
      headers: ["Column 1", "Column 2"],
      rows: [["x", "y"]],
    });
  });

  it("copes with no rows", () => {
    expect(toTable([], true)).toEqual({ headers: [], rows: [] });
  });
});

describe("isStrictNumber", () => {
  it("accepts plain numbers and rejects codes, grouping and huge values", () => {
    for (const ok of ["0", "-12", "3.5", "1e5", "-0.25"])
      expect(isStrictNumber(ok)).toBe(true);
    for (const bad of [
      "007",
      "1,200",
      "₹5",
      "",
      " 1",
      "1.",
      "1234567890123456",
      "+5",
      "1e400",
      "1e-400",
    ])
      expect(isStrictNumber(bad)).toBe(false);
  });
});

describe("parseLooseNumber", () => {
  it("reads Indian and Western grouping, currency and brackets", () => {
    expect(parseLooseNumber("12,34,567.50")).toBe(1234567.5);
    expect(parseLooseNumber("1,234,567")).toBe(1234567);
    expect(parseLooseNumber("₹ 1,200")).toBe(1200);
    expect(parseLooseNumber("Rs. 99.9")).toBe(99.9);
    expect(parseLooseNumber("(500)")).toBe(-500);
    expect(parseLooseNumber("-$3")).toBe(-3);
  });

  it.each([
    [".5", 0.5],
    ["-.75", -0.75],
    ["1.5E+3", 1500],
    ["$(300.00)", -300],
    ["(₹300)", -300],
    ["\u2212500", -500],
    ["US$ 500", 500],
    ["AED 50", 50],
    ["100,00,00,000", 1_000_000_000],
  ])("reads %s", (cell, value) => expect(parseLooseNumber(cell)).toBe(value));

  it("leaves codes and words alone", () => {
    for (const cell of ["12E3", "-", ".", "()", "Rs", "1e+999"])
      expect(parseLooseNumber(cell)).toBeNull();
  });

  it("rejects codes with leading zeros and badly grouped digits", () => {
    expect(parseLooseNumber("400001")).toBe(400001);
    expect(parseLooseNumber("0091")).toBeNull();
    expect(parseLooseNumber("12,3")).toBeNull();
    expect(parseLooseNumber("abc")).toBeNull();
    expect(parseLooseNumber("1.2.3")).toBeNull();
  });
});

describe("inferColumnType", () => {
  it("ignores empty cells and picks the narrowest type", () => {
    expect(inferColumnType(["1", "", "2.5"])).toBe("number");
    expect(inferColumnType(["TRUE", "false"])).toBe("boolean");
    expect(inferColumnType(["2026-01-31", "2026-02-01T10:00:00Z"])).toBe(
      "date",
    );
    expect(inferColumnType(["1", "x"])).toBe("text");
    expect(inferColumnType(["", " "])).toBe("empty");
  });
});

describe("isIsoDate", () => {
  it("refuses dates and times that don't exist", () => {
    for (const ok of ["2024-02-29", "2026-01-31 23:59", "0001-01-01"])
      expect(isIsoDate(ok)).toBe(true);
    for (const bad of [
      "2026-02-30",
      "2026-02-29",
      "2026-13-01",
      "2026-01-01 10:75",
    ])
      expect(isIsoDate(bad)).toBe(false);
  });
});

describe("coerceCell", () => {
  const all = { numbers: true, booleans: true, nulls: true };

  it("converts by the chosen rules", () => {
    expect(coerceCell("42", all)).toBe(42);
    expect(coerceCell("True", all)).toBe(true);
    expect(coerceCell("", all)).toBeNull();
    expect(coerceCell("0042", all)).toBe("0042");
    expect(
      coerceCell("42", { numbers: false, booleans: false, nulls: false }),
    ).toBe("42");
  });
});

describe("sortRowIndexes", () => {
  const rows = [["10"], ["9"], [""], ["₹1,000"], ["apple"], ["Banana"]];

  it("sorts numbers by value and text alphabetically, blanks last", () => {
    expect(sortRowIndexes(rows, 0, "asc")).toEqual([1, 0, 3, 4, 5, 2]);
    expect(sortRowIndexes(rows, 0, "desc")).toEqual([5, 4, 3, 0, 1, 2]);
  });

  it("sorts only the given rows", () => {
    expect(sortRowIndexes(rows, 0, "asc", [0, 1])).toEqual([1, 0]);
  });
});
