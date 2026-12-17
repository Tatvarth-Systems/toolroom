import { describe, expect, it } from "vitest";

import { isPan, normalisePan } from "./pan";

describe("PAN", () => {
  it("accepts the pattern however it was typed", () => {
    expect(isPan("AAAPZ0000A")).toBe(true);
    expect(isPan(" aaapz 0000 a")).toBe(true);
    expect(normalisePan("aaapz-0000 a")).toBe("AAAPZ0000A");
  });

  it("rejects the wrong length, order and holder letter", () => {
    expect(isPan("")).toBe(false);
    expect(isPan("AAAPZ000A")).toBe(false);
    expect(isPan("AAAP00000A")).toBe(false);
    expect(isPan("AAAXZ0000A")).toBe(false);
  });
});
