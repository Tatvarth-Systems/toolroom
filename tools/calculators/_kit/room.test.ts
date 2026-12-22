import { describe, expect, it } from "vitest";

import { convertTyped, formatArea, toSquareMetres } from "./room";

describe("room units", () => {
  it("converts typed sizes", () => {
    expect(convertTyped("10", "m")).toBe("3.05");
    expect(convertTyped("3.05", "ft")).toBe("10.01");
    expect(convertTyped("100", "m", 2)).toBe("9.29");
    expect(convertTyped("", "m")).toBe("");
    expect(convertTyped("abc", "m")).toBe("abc");
  });

  it("writes areas in either unit", () => {
    expect(formatArea(toSquareMetres(100, "ft"), "ft")).toBe("100 sq ft");
    expect(formatArea(toSquareMetres(100, "ft"), "m")).toBe("9.3 sq m");
    expect(formatArea(12, "m")).toBe("12 sq m");
  });
});
