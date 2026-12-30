import { describe, expect, it } from "vitest";

import { describeMolecule, readMolecule } from "./logic";

describe("readMolecule", () => {
  it("goes through a MOL file and back without a change", () => {
    const first = readMolecule("CN1C=NC2=C1C(=O)N(C(=O)N2C)C");
    const drawn = first && describeMolecule(first);
    expect(drawn?.facts.formula).toBe("C8H10N4O2");
    const again = readMolecule(drawn?.molfile ?? "");
    expect(again && describeMolecule(again)?.smiles).toBe(drawn?.smiles);
  });

  it("keeps the handedness", () => {
    /** Writes the SMILES the page would show. */
    const smilesOf = (text: string) => {
      const molecule = readMolecule(text);
      return molecule && describeMolecule(molecule)?.smiles;
    };
    expect(smilesOf("C[C@H](N)C(=O)O")).not.toBe(smilesOf("C[C@@H](N)C(=O)O"));
  });

  it("gives nothing for other text", () => {
    expect(readMolecule("not a molecule")).toBeUndefined();
    expect(readMolecule("")).toBeUndefined();
  });
});
