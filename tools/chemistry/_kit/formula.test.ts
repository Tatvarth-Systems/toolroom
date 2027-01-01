import { describe, expect, it } from "vitest";

import { ELEMENTS } from "./atomic-weights";
import { molarMass, parseFormula } from "./formula";
import { findByCase, findByName, REAGENTS } from "./reagents";

/** Reads a formula that must be valid. */
const read = (text: string) => {
  const { formula, error } = parseFormula(text);
  if (!formula) throw new Error(`${text}: ${error}`);
  return formula;
};

describe("parseFormula", () => {
  it("reads brackets inside brackets", () => {
    expect(read("K4[Fe(CN)6]").counts).toEqual({ K: 4, Fe: 1, C: 6, N: 6 });
    expect(read("Al2(SO4)3").counts).toEqual({ Al: 2, S: 3, O: 12 });
  });

  it("reads water of crystallisation with any kind of dot", () => {
    for (const dot of ["·", ".", "*", "•", " . "])
      expect(read(`CuSO4${dot}5H2O`).counts).toEqual({
        Cu: 1,
        S: 1,
        O: 9,
        H: 10,
      });
    expect(read("CaSO4·1/2H2O").counts.H).toBe(1);
    expect(read("CaSO4.0.5H2O").counts.H).toBe(1);
    expect(read("CaSO4·0.5H2O").counts.H).toBe(1);
    expect(read("NH2OH.HCl").counts).toEqual({ N: 1, H: 4, O: 1, Cl: 1 });
  });

  it("keeps a decimal point between atoms", () => {
    expect(read("Fe0.95O").counts).toEqual({ Fe: 0.95, O: 1 });
  });

  it("tells Co from CO and reads two-letter symbols first", () => {
    expect(read("Co").counts).toEqual({ Co: 1 });
    expect(read("CO").counts).toEqual({ C: 1, O: 1 });
  });

  it("reads charges", () => {
    expect(read("SO4^2-")).toMatchObject({ charge: -2, pretty: "SO₄²⁻" });
    expect(read("SO₄²⁻").charge).toBe(-2);
    expect(read("NH4+")).toMatchObject({ charge: 1, counts: { N: 1, H: 4 } });
    expect(read("Ca2+")).toMatchObject({ charge: 2, counts: { Ca: 1 } });
    expect(read("OH-").charge).toBe(-1);
    expect(read("Ca++").charge).toBe(2);
    expect(read("Hg2^2+").counts).toEqual({ Hg: 2 });
  });

  it("asks when a charge could be read in two ways", () => {
    expect(parseFormula("SO42-").error).toContain("SO4^2-");
    expect(parseFormula("I3-").error).toContain("I3^-");
  });

  it("counts a number in front", () => {
    expect(read("2H2O")).toMatchObject({
      coefficient: 2,
      counts: { H: 4, O: 2 },
      pretty: "2H₂O",
    });
  });

  it("explains what is wrong", () => {
    expect(parseFormula("nacl").error).toBe("Did you mean NaCl?");
    expect(parseFormula("Xy2").error).toContain('no element "Xy"');
    expect(parseFormula("Ca(OH").error).toContain("missing");
    expect(parseFormula("CaOH)2").error).toContain("without an opening");
    expect(parseFormula("Ca()2").error).toContain("empty");
    expect(parseFormula("H0").error).toContain("can't be 0");
    expect(parseFormula("CuSO4·").error).toContain("missing after the dot");
    expect(parseFormula("5").error).toBeTruthy();
    expect(parseFormula("  ")).toEqual({});
    expect(parseFormula("H".repeat(300)).error).toContain("too long");
  });
});

describe("molarMass", () => {
  // PubChem's molecular weights, read on 2026-12-30.
  it.each([
    ["H2O", 18.015],
    ["KMnO4", 158.034],
    ["KHC8H4O4", 204.22],
    ["CuSO4·5H2O", 249.69],
    ["C6H12O6", 180.16],
    ["(NH4)2Fe(SO4)2·6H2O", 392.1],
    ["C10H14N2Na2O8·2H2O", 372.24],
    ["K4[Fe(CN)6]·3H2O", 422.39],
  ])("matches the published value of %s", (text, expected) => {
    expect(Math.abs(molarMass(read(text).counts) - expected)).toBeLessThan(
      0.03,
    );
  });
});

describe("element and chemical lists", () => {
  it("hold all 118 elements in order", () => {
    expect(ELEMENTS).toHaveLength(118);
    ELEMENTS.forEach(({ z, weight }, index) => {
      expect(z).toBe(index + 1);
      expect(weight).toBeGreaterThan(0);
    });
  });

  it("have readable formulas and valid CAS check digits", () => {
    for (const { formula, cas } of REAGENTS) {
      expect(parseFormula(formula).formula, formula).toBeDefined();
      const digits = cas.replaceAll("-", "");
      const sum = [...digits.slice(0, -1)]
        .reverse()
        .reduce(
          (total, digit, index) => total + Number(digit) * (index + 1),
          0,
        );
      expect(sum % 10, cas).toBe(Number(digits.slice(-1)));
    }
  });

  it("are found by trade name and in the wrong case", () => {
    expect(findByName("Caustic Soda")?.formula).toBe("NaOH");
    expect(findByName("sulphuric acid")?.formula).toBe("H2SO4");
    expect(findByName("aluminum sulfate")?.formula).toBe("Al2(SO4)3");
    expect(findByName("unobtainium")).toBeUndefined();
    expect(findByCase("naoh")).toBe("NaOH");
  });
});

it("reads the charge behind a square bracket", () => {
  const { formula } = parseFormula("[Fe(CN)6]3-");
  expect(formula).toMatchObject({ charge: -3 });
  expect(molarMass(formula!.counts)).toBeCloseTo(211.95, 1);
  expect(parseFormula("[Cu(NH3)4]2+").formula).toMatchObject({ charge: 2 });
});

it("takes a space before water as the dot", () => {
  for (const text of ["CuSO4 5H2O", "CuSO4 5 H2O"])
    expect(molarMass(parseFormula(text).formula!.counts)).toBeCloseTo(
      249.68,
      1,
    );
  expect(
    molarMass(parseFormula("K2SO4*2CaSO4*2H2O").formula!.counts),
  ).toBeCloseTo(482.5, 0);
});

it("tells dry salts from hydrates by name", () => {
  expect(findByName("sodium thiosulphate")?.formula).toBe("Na2S2O3");
  expect(findByName("washing soda")?.formula).toBe("Na2CO3·10H2O");
  expect(findByName("liquid chlorine")).toBeUndefined();
});
