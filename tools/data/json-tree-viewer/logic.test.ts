import { describe, expect, it } from "vitest";

import { pathKey, toJsonPath, toJsonPointer } from "../_table/json-path";
import {
  asTable,
  containersToDepth,
  jsonStats,
  searchJson,
  summarize,
  valueAt,
} from "./logic";

const doc = {
  store: { name: "Asha Stores", "pin code": "411001" },
  orders: [
    { id: 1, items: ["pen", "ink"], total: 120 },
    { id: 2, items: [], total: null, note: { text: "Gift" } },
  ],
};

describe("paths", () => {
  it("writes JSONPath and JSON Pointer", () => {
    expect(toJsonPath([])).toBe("$");
    expect(toJsonPath(["orders", 0, "items"])).toBe("$.orders[0].items");
    expect(toJsonPath(["store", "pin code", "it's"])).toBe(
      "$.store['pin code']['it\\'s']",
    );
    expect(toJsonPointer(["a/b", "m~n", 3])).toBe("/a~1b/m~0n/3");
    expect(toJsonPointer([])).toBe("");
  });
});

describe("jsonStats", () => {
  it("counts values, containers, depth and keys", () => {
    expect(jsonStats(doc)).toEqual({
      values: 9,
      objects: 5,
      arrays: 3,
      depth: 4,
      keys: 9,
    });
    expect(jsonStats(5)).toEqual({
      values: 1,
      objects: 0,
      arrays: 0,
      depth: 0,
      keys: 0,
    });
  });
});

describe("containersToDepth", () => {
  it("opens containers above the depth", () => {
    expect([...containersToDepth(doc, 2)]).toEqual([
      pathKey([]),
      pathKey(["store"]),
      pathKey(["orders"]),
    ]);
    expect(containersToDepth(doc, 0).size).toBe(0);
    expect([...containersToDepth(doc, 10, 4)]).toEqual([
      pathKey([]),
      pathKey(["store"]),
      pathKey(["orders"]),
      pathKey(["orders", 0]),
    ]);
  });
});

describe("searchJson", () => {
  it("finds keys and values in document order and opens their parents", () => {
    const result = searchJson(doc, "gift");
    expect(result.matches).toEqual([["orders", 1, "note", "text"]]);
    expect(result.open).toEqual(
      new Set([
        pathKey([]),
        pathKey(["orders"]),
        pathKey(["orders", 1]),
        pathKey(["orders", 1, "note"]),
      ]),
    );
    expect(searchJson(doc, "id").matches).toEqual([
      ["orders", 0, "id"],
      ["orders", 1, "id"],
    ]);
    expect(searchJson(doc, "120").total).toBe(1);
    expect(searchJson(doc, "Gift", true).total).toBe(1);
    expect(searchJson(doc, "GIFT", true).total).toBe(0);
  });
});

describe("valueAt", () => {
  it("follows a path", () => {
    expect(valueAt(doc, ["orders", 1, "note", "text"])).toBe("Gift");
    expect(valueAt(doc, ["orders", "0"])).toBeUndefined();
    expect(valueAt(doc, ["missing"])).toBeUndefined();
  });
});

describe("asTable", () => {
  it("turns a list of objects into rows", () => {
    expect(asTable(doc.orders)).toEqual({
      headers: ["id", "items", "total", "note"],
      rows: [
        ["1", '["pen","ink"]', "120", ""],
        ["2", "[]", "", '{"text":"Gift"}'],
      ],
    });
    expect(asTable([1, 2])).toBeNull();
    expect(asTable([])).toBeNull();
  });
});

describe("summarize", () => {
  it("describes collapsed values", () => {
    expect(summarize(doc.orders)).toBe("[2 items]");
    expect(summarize({ a: 1 })).toBe("{1 key}");
    expect(summarize("x".repeat(100), 10)).toBe('"xxxxxxx…"');
    expect(summarize(null)).toBe("null");
  });
});
