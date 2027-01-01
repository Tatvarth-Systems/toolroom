import { describe, expect, it } from "vitest";

import { joinTables, suggestKeys, type JoinOptions } from "./logic";

const orders = {
  headers: ["order", "customer_id", "amount"],
  rows: [
    ["A1", "C1", "100"],
    ["A2", "c2 ", "50"],
    ["A3", "C9", "75"],
    ["A4", "", "10"],
  ],
};
const customers = {
  headers: ["customer_id", "name", "amount"],
  rows: [
    ["C1", "Asha", "x"],
    ["C2", "Ravi", "y"],
    ["C3", "Neha", "z"],
    ["C1", "Asha again", "w"],
  ],
};

const base: JoinOptions = {
  leftKey: 1,
  rightKey: 0,
  kind: "left",
  ignoreCase: true,
  rightColumns: null,
  matches: "first",
  flag: false,
  rightName: "B",
};

describe("joinTables", () => {
  it("keeps every row of B in a full join, even with First match", () => {
    const result = joinTables(
      { headers: ["id"], rows: [["1"], ["2"]] },
      {
        headers: ["id", "v"],
        rows: [
          ["2", "x"],
          ["2", "y"],
          ["3", "z"],
        ],
      },
      {
        leftKey: 0,
        rightKey: 0,
        kind: "full",
        ignoreCase: true,
        rightColumns: null,
        matches: "first",
        flag: false,
        rightName: "B",
      },
    );
    expect(result.rows).toEqual([
      ["1", ""],
      ["2", "x"],
      ["2", "y"],
      ["3", "z"],
    ]);
  });

  it("looks values up like VLOOKUP, renaming clashing columns", () => {
    expect(joinTables(orders, customers, base)).toEqual({
      headers: ["order", "customer_id", "amount", "name", "amount (B)"],
      rows: [
        ["A1", "C1", "100", "Asha", "x"],
        ["A2", "c2 ", "50", "Ravi", "y"],
        ["A3", "C9", "75", "", ""],
        ["A4", "", "10", "", ""],
      ],
      stats: {
        matched: 2,
        leftUnmatched: 2,
        rightUnmatched: 1,
        duplicateKeys: 1,
      },
    });
  });

  it("respects case when asked and can repeat rows for every match", () => {
    expect(
      joinTables(orders, customers, { ...base, ignoreCase: false }).stats
        .matched,
    ).toBe(1);
    const all = joinTables(orders, customers, {
      ...base,
      kind: "inner",
      matches: "all",
      rightColumns: [1],
    });
    expect(all.headers).toEqual(["order", "customer_id", "amount", "name"]);
    expect(all.rows).toEqual([
      ["A1", "C1", "100", "Asha"],
      ["A1", "C1", "100", "Asha again"],
      ["A2", "c2 ", "50", "Ravi"],
    ]);
  });

  it("adds a found flag and full-join rows from the second file", () => {
    const full = joinTables(orders, customers, {
      ...base,
      kind: "full",
      flag: true,
      rightColumns: [1],
    });
    expect(full.headers).toEqual([
      "order",
      "customer_id",
      "amount",
      "name",
      "Found in B",
    ]);
    expect(full.rows.map((row) => row[4])).toEqual([
      "yes",
      "yes",
      "yes",
      "no",
      "no",
      "only here",
    ]);
    expect(full.rows[5]).toEqual(["", "C3", "", "Neha", "only here"]);
  });

  it("lists rows without a match on either side", () => {
    expect(
      joinTables(orders, customers, { ...base, kind: "left-only" }),
    ).toMatchObject({
      headers: orders.headers,
      rows: [
        ["A3", "C9", "75"],
        ["A4", "", "10"],
      ],
    });
    expect(
      joinTables(orders, customers, { ...base, kind: "right-only" }).rows,
    ).toEqual([["C3", "Neha", "z"]]);
  });
});

describe("suggestKeys", () => {
  it("prefers shared ID-like headers", () => {
    expect(suggestKeys(orders.headers, customers.headers)).toEqual({
      leftKey: 1,
      rightKey: 0,
    });
    expect(suggestKeys(["Order", "Customer ID"], ["ID", "Name"])).toMatchObject(
      { leftKey: 1, rightKey: 0 },
    );
    expect(suggestKeys(["a"], ["b"])).toEqual({ leftKey: 0, rightKey: 0 });
  });
});
