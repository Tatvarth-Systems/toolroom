import { describe, expect, it } from "vitest";

import {
  countHeaderRows,
  gridToJson,
  layoutTable,
  mergeHeaderRows,
  spannedRows,
  tableLabel,
  toGridTable,
  type RawCell,
} from "./logic";

/** Shorthand for a data cell. */
const td = (text: string, rowSpan = 1, colSpan = 1): RawCell => ({
  text,
  rowSpan,
  colSpan,
  header: false,
});
/** Shorthand for a header cell. */
const th = (text: string, rowSpan = 1, colSpan = 1): RawCell => ({
  text,
  rowSpan,
  colSpan,
  header: true,
});

describe("layoutTable", () => {
  it("keeps a span inside its group of rows", () => {
    expect(spannedRows(0, 3)).toBe(3);
    expect(spannedRows(5, 2)).toBe(2);
    expect(spannedRows(1, 4)).toBe(1);
  });

  it("places cells around row and column spans", () => {
    const rows = [
      [td("A", 2), td("B", 1, 2)],
      [td("C"), td("D")],
      [td("E"), td("F"), td("G")],
    ];
    expect(layoutTable(rows, false)).toEqual([
      ["A", "B", ""],
      ["", "C", "D"],
      ["E", "F", "G"],
    ]);
    expect(layoutTable(rows, true)).toEqual([
      ["A", "B", "B"],
      ["A", "C", "D"],
      ["E", "F", "G"],
    ]);
  });

  it("pads ragged rows and caps spans that run past the table", () => {
    expect(layoutTable([[td("x", 5)], [td("y"), td("z")]], true)).toEqual([
      ["x", "", ""],
      ["x", "y", "z"],
    ]);
  });
});

describe("header rows", () => {
  const rows = [
    [th("Region", 2), th("Sales", 1, 2)],
    [th("Q1"), th("Q2")],
    [td("South"), td("10"), td("20")],
  ];

  it("counts leading rows of header cells", () => {
    expect(countHeaderRows(rows)).toBe(2);
    expect(countHeaderRows([[td("a")]])).toBe(0);
  });

  it("merges stacked headers into one row of names", () => {
    expect(
      mergeHeaderRows([
        ["Region", "Sales", "Sales"],
        ["Region", "Q1", "Q2"],
      ]),
    ).toEqual(["Region", "Sales / Q1", "Sales / Q2"]);
  });

  it("builds a grid table with merged or separate header rows", () => {
    expect(
      toGridTable(
        { caption: "", rows },
        { repeatSpans: false, mergeHeaders: true },
      ),
    ).toEqual({
      caption: "",
      rows: [
        ["Region", "Sales / Q1", "Sales / Q2"],
        ["South", "10", "20"],
      ],
      headerRows: 1,
    });
    expect(
      toGridTable(
        { caption: "", rows },
        { repeatSpans: false, mergeHeaders: false },
      ).rows,
    ).toEqual([
      ["Region", "Sales", "Sales"],
      ["Region", "Q1", "Q2"],
      ["South", "10", "20"],
    ]);
  });
});

describe("tableLabel", () => {
  it("names a table by its caption or first cells", () => {
    expect(
      tableLabel(
        { caption: "Prices", rows: [["a"], ["1"], ["2"]], headerRows: 1 },
        1,
      ),
    ).toBe("Table 2: Prices (2 rows × 1 column)");
    expect(
      tableLabel(
        { caption: "", rows: [["a", "b", "c", "d"]], headerRows: 0 },
        0,
      ),
    ).toBe("Table 1: a, b, c (1 row × 4 columns)");
  });
});

describe("gridToJson", () => {
  it("writes typed records keyed by the header", () => {
    expect(
      gridToJson(
        [
          ["name", "price", "pin"],
          ["Pen", "1250.50", "011234"],
        ],
        true,
        "none",
      ),
    ).toBe('[{"name":"Pen","price":1250.5,"pin":"011234"}]');
  });
});
