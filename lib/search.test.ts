import { describe, expect, it } from "vitest";

import { normalize, scoreEntry, searchTools, tokenize } from "./search";

const entry = (
  name: string,
  keywords: string[] = [],
  tagline = "",
  categoryName = "Text",
) => ({ name, keywords, tagline, categoryName });

const entries = [
  entry("Word Counter", ["character counter", "letter count"], "Count words"),
  entry("JSON Formatter", ["json validator", "pretty print"], "", "Developer"),
  entry("Case Converter", ["uppercase", "lowercase"], "Change letter case"),
  entry("Password Generator", ["strong password"], "", "Security"),
];

describe("normalize and tokenize", () => {
  it("lower-cases and strips accents", () => {
    expect(normalize("Résumé")).toBe("resume");
  });

  it("splits on whitespace and drops empties", () => {
    expect(tokenize("  JSON   Format ")).toEqual(["json", "format"]);
  });
});

describe("scoreEntry", () => {
  it("ranks a name prefix above a keyword match", () => {
    const [counter] = entries;
    expect(scoreEntry(counter, ["word"])).toBeGreaterThan(
      scoreEntry(counter, ["character"]),
    );
  });

  it("returns 0 when any token misses", () => {
    expect(scoreEntry(entries[0], ["word", "zebra"])).toBe(0);
  });
});

describe("searchTools", () => {
  it("returns everything for an empty query", () => {
    expect(searchTools(entries, "  ")).toHaveLength(entries.length);
  });

  it("finds tools by keyword synonyms", () => {
    expect(searchTools(entries, "validator").map((e) => e.name)).toEqual([
      "JSON Formatter",
    ]);
  });

  it("matches word prefixes inside names", () => {
    expect(searchTools(entries, "form")[0].name).toBe("JSON Formatter");
  });

  it("requires every token to match", () => {
    expect(searchTools(entries, "json counter")).toEqual([]);
  });

  it("puts name matches before keyword matches", () => {
    expect(searchTools(entries, "count").map((e) => e.name)).toEqual([
      "Word Counter",
    ]);
    expect(searchTools(entries, "letter").map((e) => e.name)).toEqual([
      "Word Counter",
      "Case Converter",
    ]);
  });

  it("matches the category name", () => {
    expect(searchTools(entries, "security").map((e) => e.name)).toEqual([
      "Password Generator",
    ]);
  });

  it("respects the limit", () => {
    expect(searchTools(entries, "", 2)).toHaveLength(2);
  });
});
