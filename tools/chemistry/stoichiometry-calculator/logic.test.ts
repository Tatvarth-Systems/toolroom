import { describe, expect, it } from "vitest";

import { balance } from "../chemical-equation-balancer/logic";
import { react, toMoles } from "./logic";

/** Runs a reaction with the given moles. */
const run = (text: string, given: (number | undefined)[]) => {
  const { equation, answers } = balance(text);
  return react(equation!, answers![0], given);
};

describe("toMoles", () => {
  it("handles masses, moles and purity", () => {
    expect(toMoles(36.03, "g", 18.015)).toBeCloseTo(2, 6);
    expect(toMoles(1, "kg", 100)).toBe(10);
    expect(toMoles(500, "mmol", 40)).toBe(0.5);
    expect(toMoles(100, "g", 40, 98)).toBeCloseTo(2.45, 6);
  });
});

describe("react", () => {
  it("finds the limiting reagent, products and leftovers", () => {
    // 10 g of hydrogen and 50 g of oxygen: oxygen runs out and gives 56.3 g of water.
    const outcome = run("H2 + O2 = H2O", [10 / 2.016, 50 / 31.998])!;
    expect(outcome.reactants.map(({ isLimiting }) => isLimiting)).toEqual([
      false,
      true,
    ]);
    const [water] = outcome.products;
    expect(water.moles * water.mass).toBeCloseTo(56.3, 1);
    expect(outcome.reactants[0].left! * 2.016).toBeCloseTo(3.7, 1);
  });

  it("treats blank amounts as plenty", () => {
    const outcome = run("Fe + O2 = Fe2O3", [4, undefined])!;
    expect(outcome.products[0].moles).toBe(2);
    expect(outcome.reactants[1]).toMatchObject({ used: 3, left: undefined });
  });

  it("marks both when they run out together", () => {
    const outcome = run("NaOH + HCl = NaCl + H2O", [0.1, 0.1])!;
    expect(outcome.reactants.every(({ isLimiting }) => isLimiting)).toBe(true);
    expect(outcome.reactants.every(({ left }) => left === 0)).toBe(true);
  });

  it("needs at least one amount", () => {
    expect(run("H2 + O2 = H2O", [undefined, undefined])).toBeUndefined();
  });

  it("keeps the total mass", () => {
    const outcome = run("C3H8 + O2 = CO2 + H2O", [1, 2])!;
    const used = outcome.reactants.reduce((sum, r) => sum + r.used * r.mass, 0);
    const made = outcome.products.reduce((sum, p) => sum + p.moles * p.mass, 0);
    expect(made).toBeCloseTo(used, 6);
  });

  it("agrees with the aspirin example in the text", () => {
    const { reactants, products } = run("C7H6O3 + C4H6O3 = C9H8O4 + C2H4O2", [
      toMoles(2, "g", 138.122),
      toMoles(5, "g", 102.089),
    ])!;
    expect(reactants[0].given! * 1000).toBeCloseTo(14.48, 2);
    expect(reactants[1].given! * 1000).toBeCloseTo(48.98, 2);
    expect(reactants[1].used * reactants[1].mass).toBeCloseTo(1.478, 3);
    const aspirin = products[0].moles * products[0].mass;
    expect(aspirin).toBeCloseTo(2.609, 3);
    expect((1.8 / aspirin) * 100).toBeCloseTo(69, 0);
  });
});
