import { describe, expect, it } from "vitest";

import {
  fromMarkdown,
  readMessage,
  readSpans,
  toggleLines,
  toggleMarker,
} from "./logic";

describe("toggleMarker", () => {
  it("keeps spaces outside and marks each line", () => {
    expect(toggleMarker(" sale ", "*")).toBe(" *sale* ");
    expect(toggleMarker("a b\n\nc", "_")).toBe("_a b_\n\n_c_");
    expect(toggleMarker("*sale*", "*")).toBe("sale");
    expect(toggleMarker("a\nb", "```")).toBe("```a\nb```");
    expect(toggleMarker("```a\nb```", "```")).toBe("a\nb");
  });
});

describe("toggleLines", () => {
  it("switches between lists and plain lines", () => {
    expect(toggleLines("a\nb", "numbers")).toBe("1. a\n2. b");
    expect(toggleLines("1. a\n2. b", "bullets")).toBe("- a\n- b");
    expect(toggleLines("> a", "quote")).toBe("a");
  });
});

describe("fromMarkdown", () => {
  it("translates the usual signs", () => {
    expect(
      fromMarkdown("## Big **sale**\n\n**Today** and *only* ~~50~~ 40"),
    ).toBe("*Big sale*\n\n*Today* and _only_ ~50~ 40");
    expect(fromMarkdown("* one\n* two")).toBe("- one\n- two");
    expect(fromMarkdown("[Shop](https://a.example)")).toBe(
      "Shop: https://a.example",
    );
    expect(fromMarkdown("***both***")).toBe("*_both_*");
  });
  it("leaves code and sums alone", () => {
    expect(fromMarkdown("`**a**` 2 * 3 * 4")).toBe("`**a**` 2 * 3 * 4");
    expect(fromMarkdown("```js\n**x**\n```")).toBe("```\n**x**\n```");
  });
});

describe("readSpans", () => {
  it("reads nested signs", () => {
    expect(readSpans("a *b _c_*")).toEqual([
      { text: "a " },
      { text: "b ", bold: true },
      { text: "c", bold: true, italic: true },
    ]);
  });
  it("ignores signs inside words or beside spaces", () => {
    for (const text of ["snake_case_name", "2 * 3 * 4", "* a*"])
      expect(readSpans(text)).toEqual([{ text }]);
  });
});

describe("readMessage", () => {
  it("reads lists, quotes and code", () => {
    expect(
      readMessage("- a\n2. b\n> c\n```\nx\ny\n```\nend").map(
        ({ kind }) => kind,
      ),
    ).toEqual(["bullet", "number", "quote", "code", "text"]);
  });
  it("keeps empty lines", () => {
    expect(readMessage("a\n\nb")).toHaveLength(3);
    expect(readMessage("a\n")).toHaveLength(2);
  });
});
