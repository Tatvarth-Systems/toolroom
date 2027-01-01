import { describe, expect, it } from "vitest";

import { toTable } from "../_table/table";
import {
  formatTable,
  guessCountryColumn,
  guessHeader,
  guessPhoneColumn,
  listCountries,
  phoneType,
  readCountry,
  readPhone,
  writePhone,
  type CountryCode,
  type FormatOptions,
} from "./logic";

/** Reads a cell and gives its status and E.164 form. */
const read = (cell: string, country: CountryCode) => {
  const { status, phone } = readPhone(cell, country);
  return [status, phone?.number];
};

const OPTIONS: FormatOptions = {
  column: 1,
  countryColumn: 2,
  country: "US",
  format: "e164",
  replace: false,
  details: true,
  dropInvalid: false,
  dropRepeats: false,
};

describe("readPhone", () => {
  it.each([
    ["(415) 555-2671", "US", "+14155552671"],
    ["020 7946 0018", "GB", "+442079460018"],
    ["+44 (0)20 7946 0018", "US", "+442079460018"],
    ["011 44 20 7946 0018", "US", "+442079460018"],
    ["98200 12345", "IN", "+919820012345"],
    ["'09820012345", "IN", "+919820012345"],
    ["9820012345.0", "IN", "+919820012345"],
    ["0049 30 901820", "DE", "+4930901820"],
    ["030/901820", "DE", "+4930901820"],
    ["+49 30/9018200", "DE", "+49309018200"],
    ["0664/1234567", "AT", "+436641234567"],
    ["01/5123456", "AT", "+4315123456"],
    ["022/7654321", "CH", "+41227654321"],
    ["03/234 56 78", "BE", "+3232345678"],
    ["0501234567", "AE", "+971501234567"],
    ["\u202a+61 412 345 678\u202c", "IN", "+61412345678"],
  ] as const)("reads %s from %s", (cell, country, number) =>
    expect(read(cell, country)).toEqual(["ok", number]),
  );

  it.each([
    ["971501234567", "+971501234567"],
    ["919820012345", "+919820012345"],
    ["0049 30 901820", "+4930901820"],
  ])("puts the plus back on %s", (cell, number) =>
    expect(read(cell, "US")).toEqual(["repaired", number]),
  );

  it("marks numbers in no known range as doubtful", () => {
    expect(readPhone("+1 555 123 4567", "US").status).toBe("unlikely");
    expect(readPhone("9820012345", "US").status).toBe("unlikely");
  });

  it.each([
    ["", "empty", "Blank"],
    ["9.71501E+11", "invalid", "Shortened by Excel, digits are lost"],
    ["n/a", "invalid", "Not a phone number"],
    ["12345", "invalid", "Too short"],
    ["1-800-FLOWERS", "invalid", "Has letters, type the digits"],
  ])("explains %j", (cell, status, note) =>
    expect(readPhone(cell, "GB")).toMatchObject({ status, note }),
  );

  it("counts the digits of a number with a wrong length", () =>
    expect(readPhone("415 555 26", "US")).toMatchObject({
      status: "invalid",
      note: "United States: no numbers with 8 digits",
    }));

  it("reads the exit code 011 whatever country is chosen", () =>
    expect(read("011 44 20 7946 0018", "IN")).toEqual([
      "repaired",
      "+442079460018",
    ]));

  it("uses the first of two numbers and says so", () => {
    const { note, phone } = readPhone("9820012345 / 9820054321", "IN");
    expect(phone?.number).toBe("+919820012345");
    expect(note).toBe("More than one number, first one used");
  });
});

describe("writePhone", () => {
  it("writes the formats in the article", () => {
    const { phone } = readPhone("415-555-2671 x204", "US");
    if (!phone) throw new Error("not read");
    expect(writePhone(phone, "e164")).toBe("+14155552671");
    expect(writePhone(phone, "digits")).toBe("14155552671");
    expect(writePhone(phone, "international")).toBe("+1 415 555 2671 ext. 204");
    expect(writePhone(phone, "national")).toBe("(415) 555-2671 ext. 204");
    expect(phoneType(phone)).toBe("Landline or mobile");
  });
});

describe("countries", () => {
  it.each([
    ["USA", "US"],
    ["uk", "GB"],
    ["Germany", "DE"],
    ["in", "IN"],
    [" UAE ", "AE"],
    ["Nowhere", undefined],
    ["", undefined],
  ])("reads %j", (cell, code) => expect(readCountry(cell)).toBe(code));

  it("lists them by name with the calling code", () => {
    const list = listCountries();
    expect(list.length).toBeGreaterThan(200);
    expect(list).toContainEqual({
      value: "GB",
      label: "United Kingdom (+44)",
    });
  });
});

describe("tables", () => {
  const rows = [
    ["name", "phone", "country"],
    ["Maria", "(415) 555-2671", "USA"],
    ["James", "020 7946 0018", "UK"],
    ["Maria L.", "+1 415-555-2671", ""],
    ["Old", "12345", "UK"],
  ];

  it("finds the header and the columns", () => {
    expect(guessHeader(rows)).toBe(true);
    expect(guessHeader([["(415) 555-2671"]])).toBe(false);
    const table = toTable(rows, true);
    expect(guessPhoneColumn(table)).toBe(1);
    expect(guessCountryColumn(table)).toBe(2);
    expect(
      guessPhoneColumn(toTable([["Asha", "9820012345", "Pune"]], false)),
    ).toBe(1);
    expect(guessCountryColumn(toTable([["1"]], false))).toBe(-1);
  });

  it("adds columns beside the old one", () => {
    const { table, summary } = formatTable(toTable(rows, true), OPTIONS);
    expect(table.headers).toEqual([
      "name",
      "phone",
      "phone formatted",
      "Phone country",
      "Phone type",
      "Phone check",
      "country",
    ]);
    expect(table.rows[1]).toEqual([
      "James",
      "020 7946 0018",
      "+442079460018",
      "United Kingdom",
      "Landline",
      "OK",
      "UK",
    ]);
    expect(table.rows[2][5]).toBe("Repeated. OK");
    expect(table.rows[3][2]).toBe("12345");
    expect(summary).toMatchObject({ ok: 3, invalid: 1, repeats: 1 });
  });

  it("replaces the column and leaves rows out", () => {
    const { table } = formatTable(toTable(rows, true), {
      ...OPTIONS,
      replace: true,
      details: false,
      dropInvalid: true,
      dropRepeats: true,
    });
    expect(table).toEqual({
      headers: ["name", "phone", "country"],
      rows: [
        ["Maria", "+14155552671", "USA"],
        ["James", "+442079460018", "UK"],
      ],
    });
  });
});
