import { Molecule } from "openchemlib";
import { describe, expect, it } from "vitest";

import { drawStructure, hillFormula, readStructure } from "./structures";

/** Reads the facts of a SMILES. */
const read = (smiles: string) => readStructure(Molecule.fromSmiles(smiles));

describe("readStructure", () => {
  it("gives the formula and mass of known molecules", () => {
    // Masses from PubChem.
    const known: [string, string, number][] = [
      ["CC(=O)Oc1ccccc1C(=O)O", "C9H8O4", 180.16],
      ["CN1C=NC2=C1C(=O)N(C(=O)N2C)C", "C8H10N4O2", 194.19],
      ["CC(=O)Nc1ccc(O)cc1", "C8H9NO2", 151.16],
      ["[Na+].[Cl-]", "ClNa", 58.44],
      ["OS(=O)(=O)O", "H2O4S", 98.08],
    ];
    for (const [smiles, formula, mass] of known) {
      expect(read(smiles).formula).toBe(formula);
      expect(Math.abs(read(smiles).mass - mass)).toBeLessThan(0.015);
    }
  });

  it("reports charge, isotopes, placeholders and too many bonds", () => {
    expect(read("[NH4+]").charge).toBe(1);
    expect(read("[13CH4]").hasIsotope).toBe(true);
    expect(read("*CC").hasPlaceholder).toBe(true);
    expect(read("C(C)(C)(C)(C)C").crowded).toEqual(["C"]);
    for (const smiles of [
      "CC",
      "[NH4+]",
      "OS(=O)(=O)O",
      "OP(O)(O)=O",
      "C[N+](=O)[O-]",
      "OCl(=O)(=O)=O",
    ])
      expect(read(smiles).crowded, smiles).toEqual([]);
  });

  it("writes formulas in Hill order", () => {
    expect(hillFormula({ O: 1, H: 6, C: 2 })).toBe("C2H6O");
    expect(hillFormula({ S: 1, O: 4, H: 2 })).toBe("H2O4S");
  });
});

describe("drawStructure", () => {
  it("draws on white and drops the stereo notes", () => {
    const { svg, width } = drawStructure(
      Molecule.fromSmiles("C[C@H](N)C(=O)O"),
      false,
      'A "title" <b>',
    );
    expect(svg).toContain('fill="#fff"');
    expect(svg).not.toContain("enantiomer");
    expect(svg).toContain("&lt;b&gt;");
    expect(width).toBeGreaterThan(20);
  });
});
