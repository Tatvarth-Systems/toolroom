import { describe, expect, it } from "vitest";

import { makeGroups, pickWinners, readEntries } from "./logic";

const NAMES = ["Asha", "Bilal", "Chen", "Divya", "Esha", "Farhan", "Gita"];

describe("readEntries", () => {
  it("trims entries, drops blanks and removes repeats ignoring case", () => {
    expect(readEntries(" Asha \n\nasha\nBilal\n", true)).toEqual({
      entries: ["Asha", "Bilal"],
      duplicates: 1,
    });
    expect(readEntries("Asha\nasha", false)).toEqual({
      entries: ["Asha", "asha"],
      duplicates: 0,
    });
  });
});

describe("pickWinners", () => {
  it("picks different winners and backups from the list", () => {
    const { winners, backups } = pickWinners(NAMES, 3, 2);
    expect(winners).toHaveLength(3);
    expect(backups).toHaveLength(2);
    const all = [...winners, ...backups];
    expect(new Set(all).size).toBe(5);
    for (const name of all) expect(NAMES).toContain(name);
  });

  it("never picks more than there are entries", () => {
    expect(pickWinners(["a", "b"], 5, 3)).toMatchObject({ backups: [] });
    expect(pickWinners(["a", "b"], 5, 3).winners).toHaveLength(2);
  });

  it("gives every entry the same chance", () => {
    const wins = new Map<string, number>();
    for (let i = 0; i < 7000; i++) {
      const [winner] = pickWinners(NAMES, 1, 0).winners;
      wins.set(winner, (wins.get(winner) ?? 0) + 1);
    }
    for (const name of NAMES)
      expect(Math.abs((wins.get(name) ?? 0) - 1000)).toBeLessThan(150);
  });
});

describe("makeGroups", () => {
  it("makes a number of groups with sizes differing by at most one", () => {
    const groups = makeGroups(NAMES, "groups", 3);
    expect(groups.map((group) => group.length).sort()).toEqual([2, 2, 3]);
    expect(groups.flat().sort()).toEqual([...NAMES].sort());
  });

  it("matches the examples on the page", () => {
    /** Group sizes, largest first, for a list of n entries. */
    const sizes = (n: number, by: "groups" | "size", value: number) =>
      makeGroups(
        Array.from({ length: n }, (_, i) => String(i)),
        by,
        value,
      )
        .map((group) => group.length)
        .sort((a, b) => b - a);
    expect(sizes(10, "groups", 2)).toEqual([5, 5]);
    expect(sizes(23, "groups", 4)).toEqual([6, 6, 6, 5]);
    expect(sizes(23, "size", 5)).toEqual([5, 5, 5, 4, 4]);
    expect(sizes(7, "size", 3)).toEqual([3, 2, 2]);
  });

  it("makes groups of a size", () => {
    expect(makeGroups(NAMES, "size", 2).map((group) => group.length)).toEqual([
      2, 2, 2, 1,
    ]);
  });

  it("never makes more groups than entries, or groups from nothing", () => {
    expect(makeGroups(["a", "b"], "groups", 5)).toHaveLength(2);
    expect(makeGroups([], "groups", 3)).toEqual([]);
  });
});
