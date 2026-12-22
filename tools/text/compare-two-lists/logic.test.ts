import { describe, expect, it } from "vitest";

import {
  compareLists,
  DEFAULT_COMPARE_OPTIONS,
  splitItems,
  type CompareOptions,
} from "./logic";

/** Compares with the defaults plus the given changes. */
const compare = (a: string, b: string, change: Partial<CompareOptions> = {}) =>
  compareLists(a, b, { ...DEFAULT_COMPARE_OPTIONS, ...change });

describe("compareLists", () => {
  it("finds items only in A, only in B, in both and in either", () => {
    expect(compare("apple\nbanana\ncherry", "cherry\ndate\napple")).toEqual({
      onlyA: ["banana"],
      onlyB: ["date"],
      both: ["apple", "cherry"],
      all: ["apple", "banana", "cherry", "date"],
      sizeA: 3,
      sizeB: 3,
      repeatsA: 0,
      repeatsB: 0,
    });
  });

  it("handles empty lists", () => {
    expect(compare("", "a\nb")).toMatchObject({
      onlyA: [],
      onlyB: ["a", "b"],
      both: [],
    });
    expect(compare("", "")).toMatchObject({ all: [], sizeA: 0, sizeB: 0 });
  });

  it("lists each item once and counts repeats within a list", () => {
    expect(compare("a\na\nb", "b\nb\nb")).toMatchObject({
      onlyA: ["a"],
      both: ["b"],
      repeatsA: 1,
      repeatsB: 2,
    });
  });

  it("ignores case and outer spaces as asked", () => {
    expect(compare("Apple \nPear", "apple")).toMatchObject({
      both: [],
      onlyA: ["Apple", "Pear"],
    });
    expect(
      compare("Apple \nPear", "apple", { ignoreCase: true }),
    ).toMatchObject({
      both: ["Apple"],
      onlyA: ["Pear"],
    });
    expect(compare("a ", "a", { trim: false }).both).toEqual([]);
  });

  it("sorts results when asked", () => {
    expect(
      compare("item 10\nitem 2\nItem 1", "", { sort: true }).onlyA,
    ).toEqual(["Item 1", "item 2", "item 10"]);
  });
});

describe("splitItems", () => {
  it("splits by lines, commas or any common separator, dropping empty items", () => {
    expect(splitItems("a\n\nb\n", "lines")).toEqual(["a", "b"]);
    expect(splitItems("a, b,,c\nd", "commas")).toEqual(["a", " b", "c", "d"]);
    expect(splitItems("a;b\tc,d", "any")).toEqual(["a", "b", "c", "d"]);
  });
});
