import { describe, expect, it } from "vitest";

import {
  formatFigures,
  formatFixed,
  formatMass,
  formatMolar,
  formatMoles,
  formatVolume,
} from "./amounts";

describe("formatFigures", () => {
  it("keeps significant figures and not decimals", () => {
    expect(formatFigures(0.0123456, 3)).toBe("0.0123");
    expect(formatFigures(249.6812, 5)).toBe("249.68");
    expect(formatFigures(12.5, 5)).toBe("12.5");
    expect(formatFigures(0)).toBe("0");
  });

  it("writes tiny and huge amounts as powers of ten", () => {
    expect(formatFigures(1.8e-5, 3)).toBe("1.8 × 10⁻⁵");
    expect(formatFigures(6.02214e23, 4)).toBe("6.022 × 10²³");
    expect(formatFigures(0.0001, 3)).toBe("0.0001");
  });
});

describe("formatMass and formatMoles", () => {
  it("choose a unit that reads well", () => {
    expect(formatMass(0.0025)).toBe("2.5 mg");
    expect(formatMass(56.106)).toBe("56.106 g");
    expect(formatMass(1500)).toBe("1.5 kg");
    expect(formatMoles(0.05)).toBe("50 mmol");
    expect(formatMoles(2)).toBe("2 mol");
  });
});

describe("formatVolume and formatMolar", () => {
  it("choose a unit that reads well", () => {
    expect(formatVolume(0.00005)).toBe("50 µL");
    expect(formatVolume(0.0083)).toBe("8.3 mL");
    expect(formatVolume(2)).toBe("2 L");
    expect(formatMolar(0.1)).toBe("0.1 M");
    expect(formatMolar(0.05)).toBe("50 mM");
    expect(formatMolar(2.5e-8)).toBe("25 nM");
  });
});

describe("formatFixed", () => {
  it("keeps closing zeros", () => {
    expect(formatFixed(24.6, 2, 3)).toBe("24.60");
    expect(formatFixed(24.605, 2, 3)).toBe("24.605");
    expect(formatFixed(0.1, 4)).toBe("0.1000");
  });
});
