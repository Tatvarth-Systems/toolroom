import { describe, expect, it } from "vitest";
import { read, utils } from "xlsx";

import { readWorkbook } from "../excel-to-csv/logic";
import {
  buildWorkbook,
  isoToSerial,
  rowsFromText,
  sheetName,
  toCell,
  type BuildOptions,
} from "./logic";

const options: BuildOptions = {
  detectTypes: true,
  hasHeader: true,
  fitColumns: true,
};

describe("toCell", () => {
  it("keeps codes that look like exponents as text", () => {
    for (const text of ["1E10", "12E3", "1e999"])
      expect(toCell(text, true)).toEqual({ t: "s", v: text });
  });

  it("types numbers, booleans and dates but keeps codes as text", () => {
    expect(toCell("42.5", true)).toEqual({ t: "n", v: 42.5 });
    expect(toCell("TRUE", true)).toEqual({ t: "b", v: true });
    expect(toCell("2026-01-31", true)).toEqual({
      t: "n",
      v: 46053,
      z: "yyyy-mm-dd",
    });
    expect(toCell("011234", true)).toEqual({ t: "s", v: "011234" });
    expect(toCell("=SUM(A1)", true)).toEqual({ t: "s", v: "=SUM(A1)" });
    expect(toCell("42", false)).toEqual({ t: "s", v: "42" });
  });
});

describe("isoToSerial", () => {
  it("counts like Excel around 1900 and refuses what Excel can't show", () => {
    expect(isoToSerial("1900-01-01")?.serial).toBe(1);
    expect(isoToSerial("1900-02-28")?.serial).toBe(59);
    expect(isoToSerial("1900-03-01")?.serial).toBe(61);
    for (const text of ["0001-01-01", "1850-06-15", "2026-01-31 10:75"])
      expect(isoToSerial(text)).toBeNull();
  });

  it("converts dates and local date-times, rejecting impossible dates", () => {
    expect(isoToSerial("2026-02-01T18:00")).toEqual({
      serial: 46054.75,
      time: true,
    });
    expect(isoToSerial("2026-02-30")).toBeNull();
    expect(isoToSerial("2026-01-31T10:00:00Z")).toBeNull();
  });
});

describe("sheetName", () => {
  it("avoids names Excel refuses", () => {
    expect(sheetName("History.csv", new Set())).toBe("History 1");
    expect(sheetName(`${"a".repeat(30)}'s`, new Set())).toBe("a".repeat(30));
  });

  it("removes forbidden characters, shortens and de-duplicates", () => {
    const taken = new Set<string>();
    expect(sheetName("sales/2026:Q1.csv", taken)).toBe("sales 2026 Q1");
    expect(sheetName("Sales 2026 Q1.tsv", taken)).toBe("Sales 2026 Q1 (2)");
    expect(sheetName("a".repeat(40), taken)).toHaveLength(31);
    expect(sheetName("", taken)).toBe("Sheet");
  });
});

describe("rowsFromText", () => {
  it("reads CSV and flattens JSON", () => {
    expect(rowsFromText("a;b\n1;2").rows).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
    expect(rowsFromText('[{"a":{"b":1}}]').rows).toEqual([["a.b"], ["1"]]);
    expect(rowsFromText("[oops").error).toBeTruthy();
  });
});

describe("buildWorkbook", () => {
  it("says which cell is too long for Excel", () => {
    expect(() =>
      buildWorkbook([{ name: "a", text: `x\n${"y".repeat(32_768)}` }], options),
    ).toThrow("Cell A2 has 32,768 characters");
  });

  it("makes one typed sheet per source that reads back the same", () => {
    const bytes = buildWorkbook(
      [
        {
          name: "orders.csv",
          text: "id,date,pin,paid\n1,2026-01-31,011234,true",
        },
        { name: "orders.csv", text: '[{"x": 1}]' },
      ],
      options,
    );
    const book = read(bytes, { type: "array" });
    expect(book.SheetNames).toEqual(["orders", "orders (2)"]);
    const sheet = book.Sheets.orders;
    expect(sheet.A2).toMatchObject({ t: "n", v: 1 });
    expect(sheet.C2).toMatchObject({ t: "s", v: "011234" });
    expect(sheet["!autofilter"]).toEqual({ ref: "A1:D2" });
    expect(utils.sheet_to_json(book.Sheets["orders (2)"])).toEqual([{ x: 1 }]);
    const [orders] = readWorkbook(bytes, { mode: "plain", fillMerged: false });
    expect(orders.rows).toEqual([
      ["id", "date", "pin", "paid"],
      ["1", "2026-01-31", "011234", "TRUE"],
    ]);
  });

  it("keeps header cells as text even when they look like numbers", () => {
    const book = read(
      buildWorkbook([{ name: "a", text: "2025,2026\n1,2" }], options),
      { type: "array" },
    );
    expect(book.Sheets.a.A1).toMatchObject({ t: "s", v: "2025" });
  });
});
