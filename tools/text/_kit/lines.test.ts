import { describe, expect, it } from "vitest";

import {
  detectLineEnding,
  joinLinesLike,
  lineKey,
  mapLines,
  naturalCollator,
  splitLines,
} from "./lines";

describe("splitLines", () => {
  it("returns no lines for empty text", () => {
    expect(splitLines("")).toEqual([]);
  });

  it("treats a final line break as the end of the last line", () => {
    expect(splitLines("a\nb\n")).toEqual(["a", "b"]);
  });

  it("keeps blank lines in the middle and handles every line ending", () => {
    expect(splitLines("a\r\n\r\nb\rc")).toEqual(["a", "", "b", "c"]);
  });

  it("keeps a lone line break as one blank line", () => {
    expect(splitLines("\n")).toEqual([""]);
  });
});

describe("detectLineEnding", () => {
  it("picks the ending most lines use", () => {
    expect(detectLineEnding("a\r\nb\r\nc\n")).toBe("\r\n");
    expect(detectLineEnding("a\nb")).toBe("\n");
  });
});

describe("naturalCollator", () => {
  it("puts numbers in counting order", () => {
    expect(["item 10", "item 2"].sort(naturalCollator.compare)).toEqual([
      "item 2",
      "item 10",
    ]);
  });
});

describe("mapLines", () => {
  it("changes each line and keeps every kind of line break", () => {
    expect(mapLines("a\r\nb\n\nc", (line, i) => `${i}${line}`)).toBe(
      "0a\r\n1b\n2\n3c",
    );
  });
});

describe("lineKey", () => {
  it("ignores case and outer spaces only when asked", () => {
    expect(lineKey("  Apple ", { ignoreCase: true, trim: true })).toBe("apple");
    expect(lineKey("  Apple ", { ignoreCase: false, trim: false })).toBe(
      "  Apple ",
    );
  });

  it("treats the composed and decomposed forms of a letter as the same", () => {
    const match = { ignoreCase: false, trim: false };
    expect(lineKey("Cafe\u0301", match)).toBe(lineKey("Caf\u00e9", match));
  });
});

describe("joinLinesLike", () => {
  it("keeps the original line ending and final line break", () => {
    expect(joinLinesLike(["b", "a"], "a\r\nb\r\n")).toBe("b\r\na\r\n");
    expect(joinLinesLike(["b", "a"], "a\nb")).toBe("b\na");
    expect(joinLinesLike([], "a\n")).toBe("");
  });
});
