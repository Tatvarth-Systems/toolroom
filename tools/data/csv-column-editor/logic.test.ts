import { describe, expect, it } from "vitest";

import {
  applySpecs,
  initialSpecs,
  move,
  restyleName,
  type ColumnSpec,
} from "./logic";

const table = {
  headers: ["first", "last", "city", "phone"],
  rows: [
    ["Asha", "Rao", "Pune", "98450"],
    ["Neha", "", "Delhi", "98111"],
  ],
};

describe("applySpecs", () => {
  it("keeps the table as it is to begin with", () => {
    expect(applySpecs(table, initialSpecs(table.headers))).toEqual(table);
  });

  it("drops, reorders, renames, merges and adds columns", () => {
    const specs: ColumnSpec[] = [
      {
        id: 10,
        sources: [0, 1],
        name: "Full name",
        include: true,
        separator: " ",
        skipEmpty: true,
      },
      {
        id: 3,
        sources: [3],
        name: "Mobile",
        include: true,
        separator: " ",
        skipEmpty: true,
      },
      {
        id: 2,
        sources: [2],
        name: "city",
        include: false,
        separator: " ",
        skipEmpty: true,
      },
      {
        id: 11,
        sources: [],
        name: "Notes",
        include: true,
        separator: " ",
        skipEmpty: true,
      },
    ];
    expect(applySpecs(table, specs)).toEqual({
      headers: ["Full name", "Mobile", "Notes"],
      rows: [
        ["Asha Rao", "98450", ""],
        ["Neha", "98111", ""],
      ],
    });
  });

  it("keeps empty parts in a merge when asked", () => {
    const spec: ColumnSpec = {
      id: 1,
      sources: [0, 1, 2],
      name: "x",
      include: true,
      separator: ", ",
      skipEmpty: false,
    };
    expect(applySpecs(table, [spec]).rows[1]).toEqual(["Neha, , Delhi"]);
  });
});

describe("move", () => {
  it("swaps neighbours and ignores moves past the ends", () => {
    expect(move(["a", "b", "c"], 1, -1)).toEqual(["b", "a", "c"]);
    expect(move(["a", "b"], 1, 1)).toEqual(["a", "b"]);
  });
});

describe("restyleName", () => {
  it.each([
    ["Customer Name", "snake", "customer_name"],
    ["customerName", "snake", "customer_name"],
    ["order_ID 2", "camel", "orderId2"],
    ["first-name", "title", "First Name"],
    ["E-mail Address", "lower", "e mail address"],
    ["pin code", "upper", "PIN CODE"],
    ["  ", "snake", ""],
  ] as const)("turns %s into %s style", (name, style, expected) => {
    expect(restyleName(name, style)).toBe(expected);
  });
});
