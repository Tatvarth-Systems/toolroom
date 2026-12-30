import { describe, expect, it } from "vitest";

import { readSubstance } from "../_kit/substance";
import {
  alkaliFor,
  alkaliToWeigh,
  averageMass,
  saponificationValue,
  waterForLye,
} from "./logic";

describe("saponification value", () => {
  it("counts 28.05 mg for each mL of 0.5 N acid", () => {
    // SEAFDEC's method writes it as 28.05 × (A − B) × F ÷ S.
    expect(saponificationValue(25, 10, 0.5, 2)).toBeCloseTo(
      (28.05 * 15) / 2,
      9,
    );
  });

  it("gives a pure triglyceride its own molar mass back", () => {
    // Tripalmitin: three moles of KOH for each mole.
    const mass = readSubstance("C51H98O6").mass!;
    const grams = 2;
    const used = ((grams / mass) * 3 * 1000) / 0.5;
    const value = saponificationValue(25, 25 - used, 0.5, grams);
    expect(value).toBeCloseTo(208.5, 0);
    expect(averageMass(value)).toBeCloseTo(mass, 6);
  });
});

describe("alkali for soap", () => {
  const oils = [
    { grams: 544.2, value: 190 },
    { grams: 226.8, value: 257 },
    { grams: 136.1, value: 180 },
  ];

  it("matches a published recipe", () => {
    // Pandataps' chart, read 2026-12-30: 132.39 g of NaOH, 125.77 g at 5% superfat and 186.2 g of KOH,
    // with factors rounded to three digits.
    const soda = alkaliFor(oils, "naoh");
    expect(Math.abs(soda - 132.39)).toBeLessThan(0.5);
    expect(Math.abs(alkaliToWeigh(soda, 5, 100) - 125.77)).toBeLessThan(0.5);
    expect(alkaliFor(oils, "koh")).toBeCloseTo(186.2, 1);
  });

  it("weighs more of an impure alkali", () => {
    expect(alkaliToWeigh(186.2, 0, 90)).toBeCloseTo(206.89, 2);
  });

  it("works out the water of the lye", () => {
    expect(waterForLye(100, 25)).toBeCloseTo(300, 9);
  });
});
