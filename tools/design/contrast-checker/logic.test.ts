import { describe, expect, it } from "vitest";

import { parseColor, toOklch } from "@/lib/color";

import { nearestPassing, ratioOf } from "./logic";

describe("nearestPassing", () => {
  it("leaves a passing color alone", () => {
    expect(nearestPassing("#000000", "#ffffff", 4.5)).toBe("#000000");
  });

  it("matches the example on the page", () => {
    expect(nearestPassing("#ea580c", "#ffffff", 4.5)).toBe("#cf4b00");
  });

  it("passes with a small change and keeps the hue", () => {
    const fixed = nearestPassing("#ea580c", "#ffffff", 4.5)!;
    expect(ratioOf(fixed, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(ratioOf(fixed, "#ffffff")).toBeLessThan(4.7);
    const hue = toOklch(parseColor("#ea580c")!).h;
    expect(Math.abs(toOklch(parseColor(fixed)!).h - hue)).toBeLessThan(3);
  });

  it("goes lighter on a dark background", () => {
    const fixed = nearestPassing("#1d4ed8", "#0c0a09", 4.5)!;
    expect(toOklch(parseColor(fixed)!).l).toBeGreaterThan(
      toOklch(parseColor("#1d4ed8")!).l,
    );
  });

  it("says so when no shade can pass", () => {
    expect(nearestPassing("#808080", "#808080", 7)).toBeUndefined();
  });

  it("copes with unreadable input", () => {
    expect(nearestPassing("nope", "#fff", 4.5)).toBeUndefined();
    expect(ratioOf("nope", "#fff")).toBe(1);
  });
});
