import { describe, expect, it } from "vitest";

import { glassCss, safeOpacity, worstContrast, type Glass } from "./logic";

const GLASS: Glass = {
  tint: "#ffffff",
  opacity: 60,
  blur: 14,
  saturation: 160,
  edge: 45,
  radius: 20,
  shadow: 12,
  text: "#1c1917",
};

describe("worstContrast", () => {
  it("equals the plain contrast when the glass is solid", () => {
    expect(
      worstContrast({ ...GLASS, opacity: 100, text: "#000000" }),
    ).toBeCloseTo(21, 5);
  });

  it("is 1 when some background is as bright as the text", () => {
    expect(worstContrast({ ...GLASS, opacity: 0 })).toBe(1);
    expect(worstContrast({ ...GLASS, text: "#ffffff" })).toBe(1);
  });
});

describe("safeOpacity", () => {
  it("finds the first opacity that is readable everywhere", () => {
    const opacity = safeOpacity(GLASS)!;
    expect(worstContrast({ ...GLASS, opacity })).toBeGreaterThanOrEqual(4.5);
    expect(worstContrast({ ...GLASS, opacity: opacity - 1 })).toBeLessThan(4.5);
  });

  it("gives up when tint and text are too alike", () => {
    expect(safeOpacity({ ...GLASS, text: "#ffffff" })).toBeUndefined();
  });

  it("matches the figures in the article", () => {
    expect(safeOpacity({ ...GLASS, tint: "#ffffff", text: "#000000" })).toBe(
      46,
    );
    expect(safeOpacity({ ...GLASS, tint: "#000000", text: "#ffffff" })).toBe(
      54,
    );
  });
});

describe("glassCss", () => {
  it("adds the solid version only when asked", () => {
    expect(glassCss(GLASS, true)).toContain("prefers-reduced-transparency");
    const plain = glassCss(GLASS, false);
    expect(plain).not.toContain("@media");
    expect(plain).toContain("background: rgb(255 255 255 / 60%);");
    expect(plain).toContain("  backdrop-filter: blur(14px) saturate(160%);");
  });
});
