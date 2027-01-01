import { describe, expect, it } from "vitest";

import { csvToTextTable, displayWidth, type TextTableOptions } from "./logic";

const options: TextTableOptions = {
  format: "markdown",
  alignment: "auto",
  hasHeader: true,
  pad: true,
};
const CSV = "item,qty\nPen,12\nNotebook,3";

/** Converts with option overrides and returns the text. */
const convert = (text: string, overrides: Partial<TextTableOptions> = {}) =>
  csvToTextTable(text, { ...options, ...overrides })?.output;

describe("csvToTextTable", () => {
  it("writes an aligned Markdown table with numbers on the right", () => {
    expect(convert(CSV)).toBe(
      [
        "| item     | qty |",
        "| -------- | --: |",
        "| Pen      |  12 |",
        "| Notebook |   3 |",
      ].join("\n"),
    );
  });

  it("writes compact Markdown and honours a fixed alignment", () => {
    expect(convert(CSV, { pad: false, alignment: "center" })).toBe(
      [
        "| item | qty |",
        "| :-: | :-: |",
        "| Pen | 12 |",
        "| Notebook | 3 |",
      ].join("\n"),
    );
  });

  it("escapes pipes and turns line breaks into <br>", () => {
    expect(convert('a\n"x|y\nz"', { pad: false })).toBe(
      "| a |\n| --- |\n| x\\|y<br>z |",
    );
  });

  it("draws ASCII and Unicode boxes", () => {
    expect(convert(CSV, { format: "ascii" })).toBe(
      [
        "+----------+-----+",
        "| item     | qty |",
        "+----------+-----+",
        "| Pen      |  12 |",
        "| Notebook |   3 |",
        "+----------+-----+",
      ].join("\n"),
    );
    expect(convert("a\n1", { format: "unicode" })).toBe(
      "┌───┐\n│ a │\n├───┤\n│ 1 │\n└───┘",
    );
  });

  it("writes Jira and Confluence markup", () => {
    expect(convert("a,b\n1,\nx|y,2", { format: "jira" })).toBe(
      "||a||b||\n|1| |\n|x\\|y|2|",
    );
  });

  it("leaves the header out of boxes and Jira when there isn't one", () => {
    expect(convert("1,2", { format: "jira", hasHeader: false })).toBe("|1|2|");
    expect(convert("x", { format: "ascii", hasHeader: false })).toBe(
      "+---+\n| x |\n+---+",
    );
  });

  it("returns null for empty input", () => {
    expect(csvToTextTable("", options)).toBeNull();
  });
});

describe("displayWidth", () => {
  it("counts wide characters and emoji as two columns", () => {
    expect(displayWidth("abc")).toBe(3);
    expect(displayWidth("日本")).toBe(4);
    expect(displayWidth("👍🏽")).toBe(2);
    expect(displayWidth("🇮🇳")).toBe(2);
    expect(displayWidth("𠀀")).toBe(2);
    expect(displayWidth("©™")).toBe(2);
    expect(displayWidth("नमस्ते")).toBe(3);
  });
});
