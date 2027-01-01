import { describe, expect, it } from "vitest";

import {
  convertList,
  DEFAULT_LIST_OPTIONS,
  LIST_PRESETS,
  presetFor,
  quoteItem,
  type ListOptions,
  type ListPresetId,
} from "./logic";

/** Converts with a preset plus the given changes. */
const convert = (
  text: string,
  preset: ListPresetId,
  change: Partial<ListOptions> = {},
) =>
  convertList(text, {
    ...DEFAULT_LIST_OPTIONS,
    ...LIST_PRESETS.find((item) => item.id === preset)!.format,
    ...change,
  }).text;

describe("convertList", () => {
  it("returns nothing for an empty list", () => {
    expect(convertList("", DEFAULT_LIST_OPTIONS)).toEqual({
      text: "",
      count: 0,
      duplicatesRemoved: 0,
    });
  });

  it("turns a column into a comma list and back", () => {
    expect(convert("Pune\n  Delhi \n\nGoa\n", "comma")).toBe(
      "Pune, Delhi, Goa",
    );
    expect(convert("Pune, Delhi;Goa", "lines")).toBe("Pune\nDelhi\nGoa");
  });

  it("writes an SQL IN list with escaped quotes and bare numbers", () => {
    expect(convert("O'Brien\n42\nRavi", "sql")).toBe(
      "('O''Brien', 42, 'Ravi')",
    );
  });

  it("writes a valid JSON array", () => {
    const text = convert('say "hi"\n7\nback\\slash', "json");
    expect(JSON.parse(text)).toEqual(['say "hi"', 7, "back\\slash"]);
  });

  it("removes duplicates and sorts when asked", () => {
    expect(
      convertList("b\na\nb\nitem 10\nitem 2", {
        ...DEFAULT_LIST_OPTIONS,
        unique: true,
        sort: true,
      }),
    ).toEqual({
      text: "a, b, item 2, item 10",
      count: 4,
      duplicatesRemoved: 1,
    });
  });

  it("keeps commas inside items when the list is a column", () => {
    expect(convert("Mumbai, Maharashtra\nPune, Maharashtra", "json")).toBe(
      '["Mumbai, Maharashtra", "Pune, Maharashtra"]',
    );
  });
});

describe("quoteItem", () => {
  it("quotes long IDs in JSON and doubles backticks", () => {
    expect(quoteItem("12345678901234567890", "double", true)).toBe(
      '"12345678901234567890"',
    );
    expect(quoteItem("42", "double", true)).toBe("42");
    expect(quoteItem("a`b", "backtick", false)).toBe("`a``b`");
  });

  it("quotes with backticks and leaves plain text alone", () => {
    expect(quoteItem("id", "backtick", false)).toBe("`id`");
    expect(quoteItem("5", "single", false)).toBe("'5'");
    expect(quoteItem("5", "none", true)).toBe("5");
    expect(quoteItem("007", "double", true)).toBe('"007"');
    expect(quoteItem("0.5", "double", true)).toBe("0.5");
  });
});

describe("presetFor", () => {
  it("finds the preset a format came from", () => {
    expect(presetFor(LIST_PRESETS[2].format)).toBe("sql");
    expect(
      presetFor({ ...LIST_PRESETS[2].format, quote: "double" }),
    ).toBeUndefined();
  });
});
