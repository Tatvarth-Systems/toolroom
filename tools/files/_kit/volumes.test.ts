import { describe, expect, it } from "vitest";

import { archiveStem, groupParts, missingParts } from "./volumes";

/** Groups files with these names and returns only names. */
const group = (...names: string[]) =>
  groupParts(names.map((name) => new File([], name))).map(
    ({ stem, files, missing }) => ({
      stem,
      names: files.map(({ name }) => name),
      missing,
    }),
  );

describe("groupParts", () => {
  it("orders the parts of every kind of set", () => {
    expect(
      group("x.part10.rar", "x.part2.rar", "x.part1.rar")[0].names,
    ).toEqual(["x.part1.rar", "x.part2.rar", "x.part10.rar"]);
    expect(group("x.r01", "x.r00", "x.rar")).toEqual([
      { stem: "x", names: ["x.rar", "x.r00", "x.r01"], missing: [] },
    ]);
    expect(group("x.7z.002", "x.7z.001")).toEqual([
      { stem: "x", names: ["x.7z.001", "x.7z.002"], missing: [] },
    ]);
    expect(group("x.z01", "x.zip")[0].names).toEqual(["x.zip", "x.z01"]);
  });

  it("names missing parts", () => {
    expect(group("x.part2.rar", "x.part4.rar")[0].missing).toEqual([1, 3]);
    expect(group("x.r00")[0].missing).toEqual([1]);
    const [set] = groupParts([new File([], "x.7z.002")]);
    expect(missingParts(set)).toBe(
      "“x” isn't complete: part 1 is missing. Add all parts together.",
    );
  });

  it("keeps different archives apart", () => {
    expect(group("a.rar", "b.zip", "a.7z", "a.rar")).toHaveLength(4);
  });
});

describe("archiveStem", () => {
  it("removes endings, also double ones", () => {
    expect(["a.tar.gz", "a.b.7z", "a.tgz", "a.txt"].map(archiveStem)).toEqual([
      "a",
      "a.b",
      "a",
      "a.txt",
    ]);
  });
});
