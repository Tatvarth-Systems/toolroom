import { describe, expect, it } from "vitest";

import { findDuplicates, rowKey, type DedupeOptions } from "./logic";

const rows = [
  ["Asha", "asha@example.com", "Pune"],
  ["Ravi", "ravi@example.com", "Delhi"],
  ["asha ", "ASHA@example.com", "Mumbai"],
  ["Ravi", "ravi@example.com", "Delhi"],
];

const options: DedupeOptions = {
  columns: [],
  ignoreCase: false,
  ignoreSpaces: false,
  keep: "first",
};

describe("findDuplicates", () => {
  it("removes exact duplicate rows, keeping the first", () => {
    expect(findDuplicates(rows, options)).toEqual({
      kept: [0, 1, 2],
      removed: [{ index: 3, keptIndex: 1 }],
      groups: 1,
    });
  });

  it("matches on chosen columns, ignoring case and spaces", () => {
    const result = findDuplicates(rows, {
      ...options,
      columns: [1],
      ignoreCase: true,
      ignoreSpaces: true,
    });
    expect(result.kept).toEqual([0, 1]);
    expect(result.removed).toEqual([
      { index: 2, keptIndex: 0 },
      { index: 3, keptIndex: 1 },
    ]);
    expect(result.groups).toBe(2);
  });

  it("keeps the last copy in its own position when asked", () => {
    const result = findDuplicates(rows, {
      ...options,
      columns: [1],
      ignoreCase: true,
      keep: "last",
    });
    expect(result.kept).toEqual([2, 3]);
    expect(result.removed).toEqual([
      { index: 0, keptIndex: 2 },
      { index: 1, keptIndex: 3 },
    ]);
  });

  it("handles no rows", () => {
    expect(findDuplicates([], options)).toEqual({
      kept: [],
      removed: [],
      groups: 0,
    });
  });
});

describe("rowKey", () => {
  it("doesn't confuse cells that join to the same text", () => {
    expect(rowKey(["a,b", "c"], options)).not.toBe(
      rowKey(["a", "b,c"], options),
    );
  });

  it("treats a missing cell like an empty one", () => {
    expect(rowKey(["a"], { ...options, columns: [0, 1] })).toBe(
      rowKey(["a", ""], { ...options, columns: [0, 1] }),
    );
  });
});
