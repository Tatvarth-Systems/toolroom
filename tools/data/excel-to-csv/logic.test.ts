import { describe, expect, it } from "vitest";
import { utils, write, type BookType, type WorkSheet } from "xlsx";

import {
  cellText,
  exportSheet,
  readWorkbook,
  serialToIso,
  sheetFileName,
} from "./logic";

/** Builds a small workbook in memory, as Excel or LibreOffice would save it. */
const workbook = (
  bookType: BookType = "xlsx",
  hideSecond = false,
): Uint8Array => {
  const orders: WorkSheet = utils.aoa_to_sheet([
    ["id", "date", "amount", "pin", "paid"],
    [1, 46053, 1234.5, "011234", true],
    [2, 46054.75, 99, "560034", false],
  ]);
  orders.B2.z = "dd/mm/yyyy";
  orders.B3.z = "dd/mm/yyyy hh:mm";
  orders.C2.z = "#,##0.00";
  const merged = utils.aoa_to_sheet([
    ["Region", "Q1"],
    ["South", 10],
    [null, 20],
    [],
    [],
  ]);
  merged["!merges"] = [{ s: { r: 1, c: 0 }, e: { r: 2, c: 0 } }];
  const book = utils.book_new();
  utils.book_append_sheet(book, orders, "Orders");
  utils.book_append_sheet(book, merged, "By region");
  if (hideSecond) book.Workbook = { Sheets: [{ Hidden: 0 }, { Hidden: 1 }] };
  return new Uint8Array(write(book, { type: "array", bookType }));
};

describe("serialToIso", () => {
  it("converts whole days, date-times and times", () => {
    expect(serialToIso(46053)).toBe("2026-01-31");
    expect(serialToIso(46054.75)).toBe("2026-02-01T18:00:00");
    expect(serialToIso(0.5)).toBe("12:00:00");
  });

  it("handles the 1904 date system used by old Mac workbooks", () => {
    expect(serialToIso(0, true)).toBe("1904-01-01");
  });
});

describe("readWorkbook", () => {
  it("reads every sheet with plain values", () => {
    const [orders, region] = readWorkbook(workbook(), {
      mode: "plain",
      fillMerged: false,
    });
    expect(orders.name).toBe("Orders");
    expect(orders.rows).toEqual([
      ["id", "date", "amount", "pin", "paid"],
      ["1", "2026-01-31", "1234.5", "011234", "TRUE"],
      ["2", "2026-02-01T18:00:00", "99", "560034", "FALSE"],
    ]);
    expect(region.rows).toEqual([
      ["Region", "Q1"],
      ["South", "10"],
      ["", "20"],
    ]);
  });

  it("keeps the text Excel shows when asked", () => {
    const [orders] = readWorkbook(workbook(), {
      mode: "shown",
      fillMerged: false,
    });
    expect(orders.rows[1].slice(1, 3)).toEqual(["31/01/2026", "1,234.50"]);
  });

  it("fills merged cells when asked", () => {
    const [, region] = readWorkbook(workbook(), {
      mode: "plain",
      fillMerged: true,
    });
    expect(region.rows[2]).toEqual(["South", "20"]);
  });

  it("reads legacy .xls and OpenDocument .ods files", () => {
    for (const type of ["xls", "ods"] as const) {
      const [orders] = readWorkbook(workbook(type), {
        mode: "plain",
        fillMerged: false,
      });
      expect(orders.rows[1].slice(0, 2)).toEqual(["1", "2026-01-31"]);
      expect(orders.rows[1][3]).toBe("011234");
    }
  });

  it("marks hidden sheets", () => {
    const sheets = readWorkbook(workbook("xlsx", true), {
      mode: "plain",
      fillMerged: false,
    });
    expect(sheets.map((sheet) => sheet.hidden)).toEqual([false, true]);
  });
});

describe("cellText", () => {
  it("writes durations over a day and times in a 1904 workbook", () => {
    const hours = { t: "n", v: 27.5 / 24, z: "[h]:mm" } as const;
    expect(cellText(hours, "plain")).toBe("27:30:00");
    const time = { t: "n", v: 9.25 / 24, z: "h:mm" } as const;
    expect(cellText(time, "plain", true)).toBe("09:15:00");
    expect(cellText({ t: "n", v: 0, z: "dd/mm/yyyy" }, "plain", true)).toBe(
      "1904-01-01",
    );
  });

  it("shows lakh grouping", () => {
    const cell = { t: "n", v: 1234567.5, w: "1234567.5" } as const;
    expect(cellText({ ...cell, z: "[$₹-4009]#,##,##0.00" }, "shown")).toBe(
      "₹12,34,567.50",
    );
    expect(cellText({ ...cell, z: "General" }, "shown")).toBe("1234567.5");
  });

  it("writes errors and blanks sensibly", () => {
    expect(cellText(undefined, "plain")).toBe("");
    expect(cellText({ t: "e", v: 7, w: "#DIV/0!" }, "plain")).toBe("#DIV/0!");
  });
});

describe("exportSheet", () => {
  const rows = [
    ["id", "pin", "paid"],
    ["1", "011234", "TRUE"],
  ];

  it("writes CSV with the chosen separator", () => {
    expect(
      exportSheet(rows, {
        format: "csv",
        delimiter: ";",
        bom: false,
        hasHeader: true,
        indent: "none",
      }),
    ).toBe("id;pin;paid\r\n1;011234;TRUE");
  });

  it("writes JSON records with typed numbers and booleans, keeping codes as text", () => {
    expect(
      exportSheet(rows, {
        format: "json",
        delimiter: ",",
        bom: false,
        hasHeader: true,
        indent: "none",
      }),
    ).toBe('[{"id":1,"pin":"011234","paid":true}]');
  });
});

describe("sheetFileName", () => {
  it("removes characters file systems reject", () => {
    expect(sheetFileName("Q1/Q2: sales?", "csv")).toBe("Q1_Q2_ sales_.csv");
  });
});
