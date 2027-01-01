import { describe, expect, it } from "vitest";

import {
  changeRows,
  compareTables,
  suggestCompareKey,
  valueComparer,
  type CompareOptions,
} from "./logic";

const before = {
  headers: ["sku", "name", "price", "stock"],
  rows: [
    ["A1", "Notebook", "120", "40"],
    ["A2", "Pen", "2,450", "10"],
    ["A3", "Bag", "899", "5"],
  ],
};
const after = {
  headers: ["SKU ", "name", "price", "colour"],
  rows: [
    ["A2", "pen ", "2450.00", "blue"],
    ["A1", "Notebook", "135", "red"],
    ["A4", "Bottle", "350", "green"],
  ],
};

const options: CompareOptions = {
  key: "sku",
  ignoreCase: true,
  trimSpaces: true,
  numbersByValue: true,
  ignore: [],
};

describe("valueComparer", () => {
  it("applies case, space and number options", () => {
    expect(valueComparer(options)(" Pen", "pen")).toBe(true);
    expect(valueComparer(options)("2,450", "2450.00")).toBe(true);
    expect(
      valueComparer({ ...options, numbersByValue: false })("2,450", "2450"),
    ).toBe(false);
    expect(valueComparer({ ...options, ignoreCase: false })("Pen", "pen")).toBe(
      false,
    );
  });
});

describe("amounts", () => {
  it("sees changes in long numbers and in the currency", () => {
    const equal = valueComparer(options);
    expect(equal("50100123456789014", "50100123456789015")).toBe(false);
    expect(equal("50100123456789014", "50,100,123,456,789,014")).toBe(true);
    expect(equal("₹500", "$500")).toBe(false);
    expect(equal("₹500", "Rs. 500.00")).toBe(true);
    expect(equal("₹500", "500")).toBe(true);
  });
});

describe("compareTables", () => {
  it("keeps columns apart that differ only in capitals", () => {
    const table = { headers: ["id", "Name", "name"], rows: [["1", "A", "B"]] };
    const result = compareTables(table, table, { ...options, key: "id" });
    expect(result).toMatchObject({ ok: true, changed: [], unchanged: 1 });
  });

  it("matches rows by key and lists every kind of change", () => {
    const result = compareTables(before, after, options);
    expect(result).toEqual({
      ok: true,
      columns: ["SKU", "name", "price"],
      addedColumns: ["colour"],
      removedColumns: ["stock"],
      added: [
        {
          key: "A4",
          row: { SKU: "A4", name: "Bottle", price: "350", colour: "green" },
        },
      ],
      removed: [
        {
          key: "A3",
          row: { SKU: "A3", name: "Bag", price: "899", stock: "5" },
        },
      ],
      changed: [
        {
          key: "A1",
          row: { SKU: "A1", name: "Notebook", price: "135", colour: "red" },
          cells: [{ column: "price", before: "120", after: "135" }],
        },
      ],
      unchanged: 1,
      duplicates: { before: 0, after: 0 },
    });
  });

  it("is strict when the options are off, and can ignore columns", () => {
    const strict = compareTables(before, after, {
      ...options,
      ignoreCase: false,
      trimSpaces: false,
      numbersByValue: false,
    });
    expect(strict.ok && strict.changed.map((change) => change.key)).toEqual([
      "A2",
      "A1",
    ]);
    const ignoring = compareTables(before, after, {
      ...options,
      ignore: ["price"],
    });
    expect(ignoring.ok && ignoring.changed).toEqual([]);
  });

  it("compares by row position without a key and counts duplicate keys", () => {
    const byRow = compareTables(before, after, { ...options, key: null });
    expect(byRow.ok && byRow.changed.map((change) => change.key)).toEqual([
      "Row 1",
      "Row 2",
      "Row 3",
    ]);
    const dupes = compareTables(
      before,
      { headers: ["sku"], rows: [["A1"], ["A1"]] },
      options,
    );
    expect(dupes.ok && dupes.duplicates).toEqual({ before: 0, after: 1 });
  });

  it("explains a missing key column", () => {
    expect(compareTables(before, after, { ...options, key: "id" })).toEqual({
      ok: false,
      error: "Both files need a “id” column to match rows by it.",
    });
  });
});

describe("changeRows", () => {
  it("writes wide and long reports", () => {
    const result = compareTables(before, after, options);
    if (!result.ok) throw new Error("expected a result");
    expect(changeRows(result, "wide")).toEqual([
      ["Change", "SKU", "name", "price", "colour", "stock"],
      ["changed", "A1", "Notebook", "120 → 135", "red", ""],
      ["added", "A4", "Bottle", "350", "green", ""],
      ["removed", "A3", "Bag", "899", "", "5"],
    ]);
    expect(changeRows(result, "long")).toEqual([
      ["Change", "Row", "Column", "Before", "After"],
      ["column added", "", "colour", "", ""],
      ["column removed", "", "stock", "", ""],
      ["changed", "A1", "price", "120", "135"],
      ["added", "A4", "", "", ""],
      ["removed", "A3", "", "", ""],
    ]);
  });
});

describe("suggestCompareKey", () => {
  it("finds a unique shared column", () => {
    expect(suggestCompareKey(before, after)).toBe("sku");
    expect(
      suggestCompareKey(
        { headers: ["a"], rows: [["1"], ["1"]] },
        { headers: ["a"], rows: [["1"]] },
      ),
    ).toBeNull();
  });
});
