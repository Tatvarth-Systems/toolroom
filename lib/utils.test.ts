import { describe, expect, it } from "vitest";

import {
  cn,
  describeToolCounts,
  inSentence,
  listPreview,
  pluralize,
} from "./utils";

describe("cn", () => {
  it("joins class names from strings, arrays and objects", () => {
    expect(cn("flex", ["items-center", "gap-2"], { "font-bold": true })).toBe(
      "flex items-center gap-2 font-bold",
    );
  });

  it("drops falsy values", () => {
    expect(cn("block", false, null, undefined, 0, "", { hidden: false })).toBe(
      "block",
    );
  });

  it("keeps the last of conflicting Tailwind utilities", () => {
    expect(cn("p-2 text-sm", "p-4")).toBe("text-sm p-4");
    expect(cn("px-2 py-1", "p-3")).toBe("p-3");
  });

  it("keeps non-conflicting utilities that share a prefix", () => {
    expect(cn("text-lg", "text-red-500")).toBe("text-lg text-red-500");
  });
});

describe("pluralize", () => {
  it("uses the singular only for exactly one", () => {
    expect(pluralize(1, "tool")).toBe("1 tool");
    expect(pluralize(0, "tool")).toBe("0 tools");
    expect(pluralize(3, "category", "categories")).toBe("3 categories");
  });
});

describe("describeToolCounts", () => {
  it("covers live-only, planned-only and mixed sections", () => {
    expect(describeToolCounts(2, 0)).toBe("2 tools");
    expect(describeToolCounts(0, 1)).toBe("1 tool coming soon");
    expect(describeToolCounts(1, 4)).toBe("1 tool · 4 coming soon");
  });
});

describe("listPreview", () => {
  it("joins short lists naturally", () => {
    expect(listPreview([])).toBe("");
    expect(listPreview(["A"])).toBe("A");
    expect(listPreview(["A", "B"])).toBe("A and B");
    expect(listPreview(["A", "B", "C"])).toBe("A, B and C");
  });

  it("cuts long lists off with 'and more'", () => {
    expect(listPreview(["A", "B", "C", "D"])).toBe("A, B, C and more");
    expect(listPreview(["A", "B", "C"], 2)).toBe("A, B and more");
  });
});

describe("inSentence", () => {
  it("keeps abbreviations", () => {
    expect(inSentence("HR and office managers")).toBe("HR and office managers");
    expect(inSentence("Data analysts")).toBe("data analysts");
  });
});
