import { describe, expect, it } from "vitest";

import {
  DEFAULT_SORT_OPTIONS,
  firstNumber,
  sortLines,
  type SortOptions,
} from "./logic";

/** Sorts with the defaults plus the given changes and returns the lines. */
const sorted = (text: string, change: Partial<SortOptions> = {}): string[] =>
  sortLines(text, { ...DEFAULT_SORT_OPTIONS, ...change }).text.split("\n");

describe("sortLines", () => {
  it("returns nothing for empty input", () => {
    expect(sortLines("", DEFAULT_SORT_OPTIONS)).toMatchObject({
      text: "",
      lines: 0,
    });
  });

  it("sorts A to Z with numbers in natural order", () => {
    expect(sorted("item 10\nitem 2\nItem 1")).toEqual([
      "Item 1",
      "item 2",
      "item 10",
    ]);
    expect(sorted("item 10\nitem 2", { natural: false })).toEqual([
      "item 10",
      "item 2",
    ]);
  });

  it("sorts Z to A", () => {
    expect(sorted("b\nc\na", { descending: true })).toEqual(["c", "b", "a"]);
  });

  it("keeps equal lines in their order when ignoring case, and puts capitals first when not", () => {
    expect(sorted("b\nB\na\nA")).toEqual(["a", "A", "b", "B"]);
    expect(sorted("b\nB\na\nA", { ignoreCase: false })).toEqual([
      "A",
      "a",
      "B",
      "b",
    ]);
  });

  it("sorts accented and Indian-script words sensibly", () => {
    expect(sorted("Zoë\nÉmile\nadam")).toEqual(["adam", "Émile", "Zoë"]);
    expect(sorted("मुंबई\nअहमदाबाद\nदिल्ली")).toEqual([
      "अहमदाबाद",
      "दिल्ली",
      "मुंबई",
    ]);
  });

  it("sorts by the first number, with lines without one last", () => {
    const text = "₹1,25,000 rent\nno price\n₹999 phone\n-5 °C\nitem-3";
    expect(sorted(text, { by: "number" })).toEqual([
      "-5 °C",
      "item-3",
      "₹999 phone",
      "₹1,25,000 rent",
      "no price",
    ]);
    expect(sorted(text, { by: "number", descending: true }).at(-1)).toBe(
      "no price",
    );
    expect(
      sortLines(text, { ...DEFAULT_SORT_OPTIONS, by: "number" }).withoutNumber,
    ).toBe(1);
  });

  it("sorts by length, counting emoji as one character", () => {
    expect(sorted("ccc\na\n👍🏽👍🏽", { by: "length" })).toEqual([
      "a",
      "👍🏽👍🏽",
      "ccc",
    ]);
  });

  it("sorts by last word", () => {
    expect(
      sorted("Priya Sharma\nArjun Mehta\nRavi Kumar", { lastWord: true }),
    ).toEqual(["Ravi Kumar", "Arjun Mehta", "Priya Sharma"]);
  });

  it("reverses and shuffles without sorting", () => {
    expect(sorted("b\na\nc", { by: "reverse" })).toEqual(["c", "a", "b"]);
    const shuffled = sortLines(
      "a\nb\nc\nd",
      { ...DEFAULT_SORT_OPTIONS, by: "random" },
      () => 0,
    );
    expect(shuffled.text.split("\n").sort()).toEqual(["a", "b", "c", "d"]);
  });

  it("removes blank and repeated lines and counts them", () => {
    const result = sortLines("b\n\n  a \nB\n\na", {
      ...DEFAULT_SORT_OPTIONS,
      removeDuplicates: true,
    });
    expect(result).toEqual({
      text: "a\nb",
      lines: 2,
      blankRemoved: 2,
      duplicatesRemoved: 2,
      withoutNumber: 0,
    });
  });

  it("keeps Windows line endings and a final line break", () => {
    expect(sortLines("b\r\na\r\n", DEFAULT_SORT_OPTIONS).text).toBe(
      "a\r\nb\r\n",
    );
  });
});

describe("firstNumber", () => {
  it("reads separators, decimals and minus signs", () => {
    expect(firstNumber("Total ₹1,25,000.50")).toBe(125000.5);
    expect(firstNumber("1,234,567 views")).toBe(1234567);
    expect(firstNumber("−12 °C")).toBe(-12);
    expect(firstNumber("SKU-42")).toBe(42);
    expect(firstNumber("none")).toBeUndefined();
  });
});
