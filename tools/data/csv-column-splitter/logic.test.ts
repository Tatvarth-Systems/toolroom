import { describe, expect, it } from "vitest";

import {
  parsePositions,
  splitAt,
  splitColumn,
  splitName,
  splitOn,
  type SplitOptions,
} from "./logic";

const options: SplitOptions = {
  column: 1,
  method: "separator",
  separator: ",",
  regex: false,
  limit: "all",
  positions: [],
  trim: true,
  keepOriginal: false,
};

const table = {
  headers: ["id", "address", "pin"],
  rows: [
    ["1", "12 MG Road, Bengaluru, Karnataka", "560001"],
    ["2", "Baner, Pune", "411045"],
  ],
};

describe("splitColumn", () => {
  it("leaves out what groups in the pattern catch", () => {
    expect(splitOn("a,b;c", /(,|;)/gu, "all")).toEqual(["a", "b", "c"]);
  });

  it("splits on a separator into as many columns as the longest value needs", () => {
    expect(splitColumn(table, options)).toEqual({
      table: {
        headers: ["id", "address 1", "address 2", "address 3", "pin"],
        rows: [
          ["1", "12 MG Road", "Bengaluru", "Karnataka", "560001"],
          ["2", "Baner", "Pune", "", "411045"],
        ],
      },
      added: 2,
    });
  });

  it("splits only at the last separator and keeps the original column", () => {
    const result = splitColumn(table, {
      ...options,
      limit: "last",
      keepOriginal: true,
    });
    expect(result.table.headers).toEqual([
      "id",
      "address",
      "address 1",
      "address 2",
      "pin",
    ]);
    expect(result.table.rows[0].slice(2, 4)).toEqual([
      "12 MG Road, Bengaluru",
      "Karnataka",
    ]);
    expect(result.added).toBe(2);
  });

  it("splits names into title, first, middle and last, leaving out empty parts", () => {
    const names = {
      headers: ["name"],
      rows: [["Dr. Asha K. Rao"], ["Ravi Kumar"], ["Neha"]],
    };
    expect(
      splitColumn(names, { ...options, column: 0, method: "name" }).table,
    ).toEqual({
      headers: ["Title", "First name", "Middle name", "Last name"],
      rows: [
        ["Dr.", "Asha", "K.", "Rao"],
        ["", "Ravi", "", "Kumar"],
        ["", "Neha", "", ""],
      ],
    });
    const plain = splitColumn(
      { headers: ["name"], rows: [["Ravi Kumar"]] },
      { ...options, column: 0, method: "name" },
    );
    expect(plain.table.headers).toEqual(["First name", "Last name"]);
  });

  it("cuts at fixed positions", () => {
    const codes = { headers: ["code"], rows: [["MH12AB1234"]] };
    expect(
      splitColumn(codes, {
        ...options,
        column: 0,
        method: "positions",
        positions: [2, 4, 6],
      }).table.rows,
    ).toEqual([["MH", "12", "AB", "1234"]]);
  });

  it("supports regular expressions and reports bad ones", () => {
    const result = splitColumn(
      { headers: ["x"], rows: [["a1b22c"]] },
      { ...options, column: 0, separator: "\\d+", regex: true },
    );
    expect(result.table.rows).toEqual([["a", "b", "c"]]);
    expect(
      splitColumn(table, { ...options, separator: "(", regex: true }).error,
    ).toBeTruthy();
  });

  it("leaves the table alone without a separator or a valid column", () => {
    expect(splitColumn(table, { ...options, separator: "" }).table).toBe(table);
    expect(splitColumn(table, { ...options, column: 9 }).table).toBe(table);
  });
});

describe("helpers", () => {
  it("splits at the first or last occurrence", () => {
    expect(splitOn("a-b-c", /-/g, "first")).toEqual(["a", "b-c"]);
    expect(splitOn("a-b-c", /-/g, "last")).toEqual(["a-b", "c"]);
    expect(splitOn("abc", /-/g, "first")).toEqual(["abc"]);
  });

  it("counts emoji and accented letters as one character", () => {
    expect(splitAt("e\u0301👍🏽ab", [1, 2])).toEqual(["e\u0301", "👍🏽", "ab"]);
  });

  it("reads Indian titles", () => {
    expect(splitName("Smt. Lakshmi Devi")).toEqual([
      "Smt.",
      "Lakshmi",
      "",
      "Devi",
    ]);
    expect(splitName("")).toEqual(["", "", "", ""]);
  });

  it("reads positions", () => {
    expect(parsePositions("2, 4 x 0 10")).toEqual([2, 4, 10]);
  });
});
