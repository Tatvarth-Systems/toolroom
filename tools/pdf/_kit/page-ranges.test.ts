import { describe, expect, it } from "vitest";

import { readRangeGroups, readRanges, writeRanges } from "./page-ranges";

/** Reads ranges in a file of 12 pages, giving page indexes or the message. */
const read = (text: string) => {
  const result = readRanges(text, 12);
  return result.ok ? result.value : result.error;
};

describe("readRanges", () => {
  it("reads pages, ranges and open ends", () => {
    expect(read("1-3, 7, 10-")).toEqual([0, 1, 2, 6, 9, 10, 11]);
    expect(read("-2")).toEqual([0, 1]);
    expect(read("last")).toEqual([11]);
    expect(read("11 to end; 1")).toEqual([10, 11, 0]);
    expect(read("2–4")).toEqual([1, 2, 3]);
  });

  it("keeps the written order, counts down and drops repeats", () => {
    expect(read("5, 3-1, 2")).toEqual([4, 2, 1, 0]);
  });

  it("gives nothing for an empty box", () => {
    expect(read(" , ")).toEqual([]);
  });

  it("explains what is wrong", () => {
    expect(read("3-40")).toContain("no page 40");
    expect(read("0")).toContain("no page 0");
    expect(read("two")).toContain("isn't a page");
    expect(read("1-2-3")).toContain("isn't a page");
    expect(read("-")).toContain("isn't a page");
  });
});

it("keeps parts apart as groups", () => {
  const result = readRangeGroups("1-2, 2, 4", 5);
  expect(result.ok && result.value).toEqual([[0, 1], [1], [3]]);
});

it("writes pages as ranges and reads them back", () => {
  expect(writeRanges([6, 0, 1, 2, 2])).toBe("1-3, 7");
  expect(writeRanges([])).toBe("");
  expect(read(writeRanges([0, 4, 5, 11]))).toEqual([0, 4, 5, 11]);
});
