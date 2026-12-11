import { describe, expect, it } from "vitest";

import { cn } from "./utils";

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
