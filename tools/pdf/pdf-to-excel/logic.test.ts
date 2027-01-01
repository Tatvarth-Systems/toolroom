import { describe, expect, it } from "vitest";
import { read, utils } from "xlsx";

import { pickTables, writeCsvFiles } from "./logic";
import {
  columnName,
  displayText,
  guessDecimal,
  guessOrder,
  plainText,
  readNumber,
  toValues,
} from "./values";
import { buildWorkbook } from "./workbook";

const OPTIONS = { decimal: ".", order: "dmy" } as const;

/** Reads a number and drops the format. */
const valueOf = (text: string, decimal: "." | "," = ".") =>
  readNumber(text, decimal)?.value;

describe("currencies", () => {
  it("are read in front of an amount and behind it", () => {
    expect(readNumber("1.234,56 €", ",")).toEqual({
      value: 1234.56,
      format: '#,##0.00 "€"',
    });
    expect(valueOf("1,200.50 INR")).toBe(1200.5);
    expect(valueOf("AED 1,200.00")).toBe(1200);
    expect(valueOf("CHF 1'200.50")).toBe(1200.5);
    expect(readNumber("¥1,234", ".")?.format).toBe('"¥"#,##0');
    expect(valueOf("5 USA")).toBeUndefined();
  });
});

describe("readNumber", () => {
  it("reads Western and Indian digit groups", () => {
    expect(valueOf("108,218.09")).toBe(108218.09);
    expect(valueOf("1,08,218.09")).toBe(108218.09);
    expect(valueOf("₹ 1,047.90")).toBe(1047.9);
    expect(valueOf("Rs. 500/-")).toBe(500);
  });

  it("reads every way to print a negative amount", () => {
    for (const text of [
      "-450.00",
      "(450.00)",
      "450.00-",
      "\u2212450.00",
      "-$450.00",
      "$-450.00",
    ])
      expect(valueOf(text)).toBe(-450);
  });

  it("reads decimal commas when asked to", () => {
    expect(valueOf("1.234,56", ",")).toBe(1234.56);
    expect(valueOf("1.234,56")).toBeUndefined();
  });

  it("stores a share as a fraction", () => {
    expect(readNumber("12.5%", ".")).toEqual({ value: 0.125, format: "0.0%" });
  });

  it("leaves codes and long digits alone", () => {
    for (const text of [
      "000412",
      "123456789012",
      "12-34",
      "1,2,3",
      "NEFT1",
      "",
      "-",
      ".",
    ])
      expect(valueOf(text)).toBeUndefined();
  });
});

describe("guesses", () => {
  it("tells decimal points from decimal commas", () => {
    expect(guessDecimal([[["1.234,56", "7,00"]]])).toBe(",");
    expect(guessDecimal([[["1,234.56", "7,00", "8.00"]]])).toBe(".");
  });

  it("tells the order of dates from those that leave no doubt", () => {
    expect(guessOrder([[["01/02/2026"], ["01/22/2026"]]])).toBe("mdy");
    expect(guessOrder([[["01/02/2026"]]])).toBe("dmy");
  });
});

describe("toValues", () => {
  it("reads dates and amounts", () => {
    const rows = [
      ["Date", "Details", "Amount"],
      ["01/04/24", "Rent", "14,000.00"],
    ];
    expect(toValues(rows, OPTIONS)[1]).toEqual([
      { kind: "date", iso: "2024-04-01" },
      { kind: "text", text: "Rent" },
      { kind: "number", value: 14000, format: "#,##0.00" },
    ]);
    expect(
      toValues(rows, { decimal: null, order: null }).flat().map(plainText),
    ).toEqual(rows.flat());
  });

  it("turns Dr into a minus only when every amount is marked", () => {
    const all = toValues([["Balance"], ["10.00 Cr"], ["5.00 Dr"]], OPTIONS);
    expect(all.flat().map(plainText)).toEqual(["Balance", "10", "-5"]);
    const some = toValues([["Amount"], ["10.00"], ["5.00 Cr"]], OPTIONS);
    expect(some.flat().map(plainText)).toEqual(["Amount", "10", "5.00 Cr"]);
  });

  it("doesn't take a lone date among names for a date column", () => {
    const [, , , last] = toValues(
      [["Name"], ["Asha"], ["Ben"], ["1/2/24"]],
      OPTIONS,
    );
    expect(last[0].kind).toBe("text");
  });
});

describe("output", () => {
  const values = toValues(
    [
      ["Date", "Amount", "Account"],
      ["01/04/2024", "₹ 1,200.50", "000040001234567"],
    ],
    OPTIONS,
  );

  it("shows values the way a spreadsheet does", () => {
    expect(values[1].map(displayText)).toEqual([
      "2024-04-01",
      "₹1,200.50",
      "000040001234567",
    ]);
    expect([0, 25, 26, 701, 702].map(columnName)).toEqual([
      "A",
      "Z",
      "AA",
      "ZZ",
      "AAA",
    ]);
  });

  it("writes real numbers and dates into the workbook", () => {
    const book = read(
      buildWorkbook(
        [
          { name: "Table 1 (page 1)", values },
          { name: "Table 2 (page 1)", values },
        ],
        false,
      ),
    );
    expect(book.SheetNames).toEqual(["Table 1 (page 1)", "Table 2 (page 1)"]);
    const sheet = book.Sheets[book.SheetNames[0]];
    expect(sheet.A2).toMatchObject({ t: "n", v: 45383 });
    expect(sheet.B2).toMatchObject({ t: "n", v: 1200.5 });
    expect(sheet.C2).toMatchObject({ t: "s", v: "000040001234567" });
  });

  it("puts all tables on one sheet with an empty row between them", () => {
    const book = read(
      buildWorkbook(
        [
          { name: "a", values },
          { name: "b", values },
        ],
        true,
      ),
    );
    const rows = utils.sheet_to_json(book.Sheets.Tables, {
      header: 1,
      blankrows: true,
    });
    expect(rows).toHaveLength(5);
    expect(rows[3]).toEqual(["Date", "Amount", "Account"]);
  });

  it("writes CSV that Excel opens correctly and that runs no formulas", () => {
    const [file] = writeCsvFiles(
      [
        {
          name: "a",
          values: [
            [
              { kind: "text", text: "=1+1" },
              { kind: "number", value: -5, format: "0" },
            ],
          ],
        },
      ],
      "statement",
    );
    expect(file.name).toBe("statement.csv");
    expect([...file.data.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(new TextDecoder().decode(file.data)).toBe("'=1+1,-5");
  });

  it("leaves small tables out at first", () => {
    expect(pickTables([700, 8, 90])).toEqual([true, false, true]);
  });
});
