import { describe, expect, it } from "vitest";

import { content } from "./content";
import { balance, checkBalance, splitSide, writeEquation } from "./logic";

/** Balances an equation that has one answer. */
const solve = (text: string) => {
  const { answers, error } = balance(text);
  if (answers?.length !== 1)
    throw new Error(`${text}: ${error ?? `${answers?.length} answers`}`);
  return answers[0];
};

describe("splitSide", () => {
  it("tells a plus between formulas from a charge", () => {
    expect(splitSide("H2+O2")).toEqual(["H2", "O2"]);
    expect(splitSide("Na+ + Cl-")).toEqual(["Na+", "Cl-"]);
    expect(splitSide("Fe^2+ + MnO4^- + H+")).toEqual(["Fe^2+", "MnO4^-", "H+"]);
    expect(splitSide("Fe^2++Cu")).toEqual(["Fe^2+", "Cu"]);
  });
});

describe("balance", () => {
  it.each([
    ["H2 + O2 = H2O", [2, 1, 2]],
    ["Fe + O2 -> Fe2O3", [4, 3, 2]],
    ["C3H8 + O2 → CO2 + H2O", [1, 5, 3, 4]],
    ["Al + HCl = AlCl3 + H2", [2, 6, 2, 3]],
    ["Ca3(PO4)2 + SiO2 + C = CaSiO3 + CO + P4", [2, 6, 10, 6, 10, 1]],
    ["KMnO4 + HCl = KCl + MnCl2 + H2O + Cl2", [2, 16, 2, 2, 8, 5]],
    [
      "K2Cr2O7 + FeSO4 + H2SO4 = Fe2(SO4)3 + Cr2(SO4)3 + K2SO4 + H2O",
      [1, 6, 7, 3, 1, 1, 7],
    ],
    ["CuSO4·5H2O = CuSO4 + H2O", [1, 1, 5]],
    ["2 H2(g) + O2(g) ⇌ 2 H2O(l)", [2, 1, 2]],
  ])("balances %s", (text, expected) => {
    expect(solve(text)).toEqual(expected);
  });

  it("balances charges too", () => {
    expect(solve("MnO4^- + Fe^2+ + H+ = Mn^2+ + Fe^3+ + H2O")).toEqual([
      1, 5, 8, 1, 5, 4,
    ]);
    expect(solve("Cr2O7^2- + H+ + e- = Cr^3+ + H2O")).toEqual([1, 14, 6, 2, 7]);
  });

  it("lists several answers when more than one fits, the usual one among them", () => {
    const { answers } = balance(
      "KMnO4 + H2O2 + H2SO4 = K2SO4 + MnSO4 + H2O + O2",
    );
    expect(answers?.length).toBeGreaterThan(1);
    expect(answers).toContainEqual([2, 5, 3, 1, 2, 8, 5]);
  });

  it("keeps the typed numbers when several answers fit and they balance", () => {
    expect(balance("C7H6O3 + C4H6O3 = C9H8O4 + C2H4O2")).toMatchObject({
      answers: [[1, 1, 1, 1]],
      isTyped: true,
    });
    expect(
      balance("2KMnO4 + 5H2O2 + 3H2SO4 = K2SO4 + 2MnSO4 + 8H2O + 5O2").answers,
    ).toEqual([[2, 5, 3, 1, 2, 8, 5]]);
    // With only one possible answer, wrong numbers are corrected.
    expect(solve("3 H2 + O2 = H2O")).toEqual([2, 1, 2]);
  });

  it("explains why an equation can't be balanced", () => {
    expect(balance("H2 + O2 = NaCl").error).toContain("one side only");
    expect(balance("H2O = H2O2").error).toContain("No numbers balance");
    expect(balance("CO2 + CO = C").error).toBeTruthy();
    expect(balance("H2 + O2").error).toContain("->");
    expect(balance("H2 = O2 = H2O").error).toContain("only one");
    expect(balance("H2 + = H2O").error).toBeTruthy();
    expect(balance("H2 + O2 = ").error).toContain("both sides");
    expect(balance("h2 + O2 = H2O").error).toContain("capital");
    expect(balance("")).toEqual({ error: undefined });
  });

  it("always gives equal sides", () => {
    for (const text of [
      "C6H12O6 + O2 = CO2 + H2O",
      "NH3 + O2 = NO + H2O",
      "MnO4^- + C2O4^2- + H+ = Mn^2+ + CO2 + H2O",
      "Fe0.95O + O2 = Fe2O3",
    ]) {
      const { equation, answers } = balance(text);
      for (const { left, right } of checkBalance(equation!, answers![0]))
        expect(left).toBe(right);
    }
  });
});

describe("writeEquation", () => {
  it("writes small figures or plain text", () => {
    const { equation, answers } = balance("H2 + O2 = H2O");
    expect(writeEquation(equation!, answers![0])).toBe("2 H₂ + O₂ → 2 H₂O");
    expect(writeEquation(equation!, answers![0], "text")).toBe(
      "2 H2 + O2 → 2 H2O",
    );
  });

  it("agrees with the redox reactions in the text", () => {
    const rows = content.sections.flatMap(({ table }) => table?.rows ?? []);
    expect(rows.length).toBeGreaterThan(3);
    for (const [, text] of rows) {
      const { equation, answers } = balance(text);
      expect(writeEquation(equation!, answers![0])).toBe(text);
    }
  });
});
