import { describe, expect, it } from "vitest";

import { MAX_PARTS, safeName, splitRows } from "./logic";

const rows = Array.from({ length: 7 }, (_, index) => [
  String(index + 1),
  index % 2 ? "Pune" : "Delhi",
]);

describe("splitRows", () => {
  it("splits by rows per file", () => {
    const { parts } = splitRows(rows, { kind: "rows", size: 3 });
    expect(parts.map((part) => [part.label, part.rows.length])).toEqual([
      ["part-01", 3],
      ["part-02", 3],
      ["part-03", 1],
    ]);
  });

  it("splits into a number of roughly equal files", () => {
    const { parts } = splitRows(rows, { kind: "files", count: 2 });
    expect(parts.map((part) => part.rows.length)).toEqual([4, 3]);
    expect(
      splitRows(rows.slice(0, 5), { kind: "files", count: 4 }).parts.map(
        (part) => part.rows.length,
      ),
    ).toEqual([2, 1, 1, 1]);
    expect(
      splitRows(rows.slice(0, 2), { kind: "files", count: 4 }).parts,
    ).toHaveLength(2);
  });

  it("splits by the values in a column, in order of first appearance", () => {
    const { parts } = splitRows(
      [...rows, ["8", " pune "], ["9", ""], ["10", "a/b"], ["11", "a:b"]],
      { kind: "column", column: 1 },
    );
    expect(parts.map((part) => [part.label, part.rows.length])).toEqual([
      ["Delhi", 4],
      ["Pune", 3],
      ["pune (2)", 1],
      ["(empty)", 1],
      ["a_b", 1],
      ["a_b (2)", 1],
    ]);
  });

  it("refuses to make too many files", () => {
    const many = Array.from({ length: MAX_PARTS + 1 }, (_, index) => [
      String(index),
    ]);
    expect(splitRows(many, { kind: "column", column: 0 }).error).toBeTruthy();
    expect(splitRows(many, { kind: "rows", size: 1 }).error).toBeTruthy();
  });

  it("handles no rows and silly sizes", () => {
    expect(splitRows([], { kind: "rows", size: 10 }).parts).toEqual([]);
    expect(splitRows(rows, { kind: "rows", size: 0 }).parts).toHaveLength(7);
  });
});

describe("safeName", () => {
  it("removes characters file systems reject", () => {
    expect(safeName('  Tamil Nadu / "South"  ')).toBe("Tamil Nadu _ _South_");
  });
});
