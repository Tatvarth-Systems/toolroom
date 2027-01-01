import { describe, expect, it } from "vitest";

import { parseExactJson } from "../_table/exact-json";
import {
  canonical,
  changeReport,
  countChanges,
  diffJson,
  diffPath,
  jsonEqual,
  suggestKey,
  type DiffOptions,
} from "./logic";

const byPosition: DiffOptions = { arrays: "position", key: "" };

describe("jsonEqual and canonical", () => {
  it("ignores key order", () => {
    expect(
      jsonEqual(
        { a: 1, b: [1, { c: 2, d: 3 }] },
        { b: [1, { d: 3, c: 2 }], a: 1 },
      ),
    ).toBe(true);
    expect(jsonEqual([1, 2], [2, 1])).toBe(false);
    expect(jsonEqual({ a: undefined }, {})).toBe(false);
    expect(jsonEqual(1, "1")).toBe(false);
    expect(canonical({ b: 1, a: [true, null] })).toBe(
      '{"a":[true,null],"b":1e0}',
    );
  });
});

describe("diffJson", () => {
  it("compares long numbers digit by digit and 1 with 1.0 as equal", () => {
    const parse = (text: string) => {
      const result = parseExactJson(text);
      return result.ok && result.value;
    };
    const changes = diffJson(
      parse('{"id":12345678901234567890,"n":1,"p":2450.00}'),
      parse('{"id":12345678901234567891,"n":1.0,"p":2450}'),
      byPosition,
    );
    expect(changes.map((change) => change.path)).toEqual([["id"]]);
    expect(changeReport(changes)).toContain('"before": 12345678901234567890');
  });

  it("ignores the order of lists inside list items", () => {
    expect(
      diffJson([{ t: ["a", "b"] }], [{ t: ["b", "a"] }], {
        arrays: "unordered",
        key: "",
      }),
    ).toEqual([]);
  });

  it("reports added, removed and changed keys, but not reordering", () => {
    const before = { name: "Asha", city: "Pune", tags: ["a"], meta: { v: 1 } };
    const after = { meta: { v: 2 }, tags: ["a"], name: "Asha", pin: "411001" };
    expect(diffJson(before, after, byPosition)).toEqual([
      { kind: "removed", path: ["city"], before: "Pune" },
      { kind: "changed", path: ["meta", "v"], before: 1, after: 2 },
      { kind: "added", path: ["pin"], after: "411001" },
    ]);
  });

  it("reports a change of type as one change", () => {
    expect(diffJson({ a: { b: 1 } }, { a: [1] }, byPosition)).toEqual([
      { kind: "changed", path: ["a"], before: { b: 1 }, after: [1] },
    ]);
  });

  it("compares arrays by position", () => {
    expect(diffJson([1, 2, 3], [1, 5], byPosition)).toEqual([
      { kind: "changed", path: [1], before: 2, after: 5 },
      { kind: "removed", path: [2], before: 3 },
    ]);
  });

  it("matches array items by a key field", () => {
    const before = {
      items: [
        { id: 1, qty: 2 },
        { id: 2, qty: 1 },
      ],
    };
    const after = {
      items: [
        { id: 3, qty: 4 },
        { id: 1, qty: 5 },
      ],
    };
    const changes = diffJson(before, after, { arrays: "key", key: "id" });
    expect(changes).toEqual([
      {
        kind: "changed",
        path: ["items", { field: "id", value: 1 }, "qty"],
        before: 2,
        after: 5,
      },
      {
        kind: "removed",
        path: ["items", { field: "id", value: 2 }],
        before: { id: 2, qty: 1 },
      },
      {
        kind: "added",
        path: ["items", { field: "id", value: 3 }],
        after: { id: 3, qty: 4 },
      },
    ]);
    expect(diffPath(changes[0].path)).toBe("$.items[?(@.id==1)].qty");
  });

  it("falls back to position when the key isn't unique on every item", () => {
    expect(
      diffJson([{ id: 1 }, { id: 1, x: 1 }], [{ id: 1 }, { id: 1, x: 2 }], {
        arrays: "key",
        key: "id",
      }),
    ).toEqual([{ kind: "changed", path: [1, "x"], before: 1, after: 2 }]);
  });

  it("ignores order when asked, keeping duplicates", () => {
    expect(
      diffJson(["a", "b", "b"], ["b", "c", "a"], {
        arrays: "unordered",
        key: "",
      }),
    ).toEqual([
      { kind: "removed", path: [2], before: "b" },
      { kind: "added", path: [1], after: "c" },
    ]);
    expect(
      diffJson([{ x: 1, y: 2 }], [{ y: 2, x: 1 }], {
        arrays: "unordered",
        key: "",
      }),
    ).toEqual([]);
  });
});

describe("diffPath", () => {
  it("quotes keys and string values", () => {
    expect(diffPath([])).toBe("$");
    expect(diffPath(["first name", 0, { field: "sku", value: "it's" }])).toBe(
      "$['first name'][0][?(@.sku=='it\\'s')]",
    );
  });
});

describe("suggestKey", () => {
  it("finds an identifying field in lists of objects", () => {
    expect(
      suggestKey({
        data: [
          { id: "a", n: 1 },
          { id: "b", n: 1 },
        ],
      }),
    ).toBe("id");
    expect(suggestKey({ rows: [{ sku: "x" }, { sku: "y" }] })).toBe("sku");
    expect(suggestKey({ rows: [{ id: 1 }, { id: 1 }] })).toBeNull();
    expect(suggestKey([1, 2])).toBeNull();
  });
});

describe("countChanges and changeReport", () => {
  it("summarises changes", () => {
    const changes = diffJson({ a: 1, b: 2 }, { a: 3, c: 4 }, byPosition);
    expect(countChanges(changes)).toEqual({ added: 1, removed: 1, changed: 1 });
    expect(JSON.parse(changeReport(changes))).toEqual([
      { change: "changed", path: "$.a", before: 1, after: 3 },
      { change: "removed", path: "$.b", before: 2 },
      { change: "added", path: "$.c", after: 4 },
    ]);
  });
});
