import { describe, expect, it } from "vitest";

import { againstConductivity, IONS, readBalance, sumIons } from "./logic";

describe("water analysis", () => {
  it("has the equivalent weights that Hill Laboratories publish", () => {
    const published = {
      sodium: 23,
      potassium: 39.1,
      calcium: 20.05,
      magnesium: 12.15,
      chloride: 35.5,
      sulfate: 48,
      fluoride: 19,
    };
    for (const [id, weight] of Object.entries(published)) {
      const { equivalent } = IONS.find((ion) => ion.id === id)!.forms[0];
      expect(Math.abs(equivalent - weight), id).toBeLessThan(0.06);
    }
    const nitrate = IONS.find(({ id }) => id === "nitrate")!;
    expect(nitrate.forms[1].equivalent).toBeCloseTo(14, 1);
    const alkalinity = IONS.find(({ id }) => id === "alkalinity")!;
    expect(alkalinity.forms[1].equivalent).toBeCloseTo(61, 1);
  });

  it("gets the charge balance of aqion's example", () => {
    const { percent, fits } = readBalance(9.59, 9.96);
    expect(percent).toBeCloseTo(-1.89, 2);
    expect(fits).toBe(true);
  });

  it("uses the step of Standard Methods that fits the anions", () => {
    expect(readBalance(2.2, 2)).toMatchObject({ limit: 0.2, fits: true });
    expect(readBalance(2.21, 2).fits).toBe(false);
    expect(readBalance(5.3, 5)).toMatchObject({ limit: 2, fits: false });
    expect(readBalance(21, 20)).toMatchObject({ limit: 5, fits: true });
  });

  it("gives the same charge whichever way an ion is reported", () => {
    const pairs = [
      ["calcium", "ion", 40.078, "carbonate", 100.086],
      ["ammonium", "ion", 18.039, "nitrogen", 14.007],
      ["nitrate", "ion", 62.004, "nitrogen", 14.007],
      ["alkalinity", "bicarbonate", 61.016, "carbonate", 50.043],
    ] as const;
    for (const [id, one, first, other, second] of pairs) {
      const a = sumIons([{ id, form: one, value: first }]).lines[0];
      const b = sumIons([{ id, form: other, value: second }]).lines[0];
      expect(a.charge, id).toBeCloseTo(b.charge, 9);
      expect(a.solids, id).toBeCloseTo(b.solids, 9);
    }
  });

  it("adds up an ordinary well water", () => {
    const sums = sumIons([
      { id: "calcium", form: "ion", value: 62 },
      { id: "magnesium", form: "ion", value: 18 },
      { id: "sodium", form: "ion", value: 45 },
      { id: "potassium", form: "ion", value: 4 },
      { id: "alkalinity", form: "carbonate", value: 190 },
      { id: "chloride", form: "ion", value: 58 },
      { id: "sulfate", form: "ion", value: 42 },
      { id: "nitrate", form: "ion", value: 12 },
    ]);
    expect(sums.cations).toBeCloseTo(6.63, 2);
    expect(sums.anions).toBeCloseTo(6.5, 2);
    expect(sums.solids).toBeCloseTo(355, 9);
    expect(againstConductivity(sums.cations, 650)).toBeCloseTo(1.02, 2);
  });
});
