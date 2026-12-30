import { describe, expect, it } from "vitest";

import { readSmiles, readSmilesList } from "./logic";

describe("readSmiles", () => {
  it("reads a structure and its name", () => {
    const entry = readSmiles("CC(=O)Oc1ccccc1C(=O)O acetyl salicylic", true);
    expect(entry).toMatchObject({
      name: "acetyl salicylic",
      file: "acetyl-salicylic",
      facts: { formula: "C9H8O4" },
    });
  });

  it("explains mistakes in plain words", () => {
    /** Gives the message of a bad SMILES. */
    const errorOf = (text: string) => {
      const entry = readSmiles(text, true);
      return "error" in entry ? entry.error : "";
    };
    expect(errorOf("c1cccc")).toContain("ring");
    expect(errorOf("hello")).toContain("element");
    expect(errorOf("CC>>CO")).toContain("reaction");
    for (const text of ["CC(C", "CC)C", "C[Na", "CC=", "C%", "C()C", "=CC"])
      expect(errorOf(text), text).not.toBe("");
    for (const text of [
      "C/C=C/C",
      "C%10CCCCC%10",
      "[Na+].[Cl-]",
      "C#N",
      "N#[N+][O-]",
    ])
      expect(errorOf(text), text).toBe("");
  });

  it("limits the list", () => {
    const { entries, skipped } = readSmilesList("CCO\n\n".repeat(30), false);
    expect(entries).toHaveLength(24);
    expect(skipped).toBe(6);
  });
});
