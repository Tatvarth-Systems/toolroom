import { describe, expect, it } from "vitest";

import { edgeShare } from "./logic";

const MIDDLE = { isFirst: false, isLast: false };

describe("edgeShare", () => {
  it("goes to black only between clips", () => {
    expect(edgeShare(0, 10, 0.5, MIDDLE)).toBe(0);
    expect(edgeShare(0.25, 10, 0.5, MIDDLE)).toBeCloseTo(0.5);
    expect(edgeShare(5, 10, 0.5, MIDDLE)).toBe(1);
    expect(edgeShare(10, 10, 0.5, MIDDLE)).toBe(0);
    expect(edgeShare(0, 10, 0.5, { isFirst: true, isLast: false })).toBe(1);
    expect(edgeShare(10, 10, 0.5, { isFirst: false, isLast: true })).toBe(1);
  });

  it("lets short clips be seen once, and changes nothing without a fade", () => {
    expect(edgeShare(0.2, 0.4, 0.5, MIDDLE)).toBe(1);
    expect(edgeShare(0, 10, 0, MIDDLE)).toBe(1);
  });
});
