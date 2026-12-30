import { describe, expect, it } from "vitest";

import { content as acid } from "../acid-dilution-calculator/content";
import { content as buffers } from "../buffer-calculator/content";
import { BUFFERS, planBuffer } from "../buffer-calculator/logic";
import { content as molarity } from "../molarity-calculator/content";
import { content as normality } from "../normality-calculator/content";
import { massForNormality, REACTIONS } from "../normality-calculator/logic";
import { bottleMolarity, BOTTLES } from "./strengths";
import { readSubstance } from "./substance";

/** Collects the rows of the only table in a tool's copy. */
const rowsOf = (content: {
  sections: readonly { table?: { rows: readonly (readonly string[])[] } }[];
}) => content.sections.flatMap(({ table }) => table?.rows ?? []);

describe("tables in the copy match the calculators", () => {
  it("molarity: grams for 0.1 M", () => {
    for (const [name, formula, mass, grams] of rowsOf(molarity)) {
      const real = readSubstance(formula).mass!;
      expect(real.toFixed(2), name).toBe(mass);
      expect((real / 10).toFixed(3), name).toBe(grams);
    }
  });

  it("acids: molarity and mL for 1 N", () => {
    const rows = rowsOf(acid);
    expect(rows).toHaveLength(BOTTLES.length);
    BOTTLES.forEach((bottle, index) => {
      const molar = bottleMolarity(
        bottle.percent,
        bottle.density,
        readSubstance(bottle.formula).mass!,
      );
      expect(rows[index].slice(1)).toEqual([
        `${bottle.percent}%, ${bottle.density.toFixed(2)}`,
        `${molar.toFixed(2)} M`,
        (1000 / molar / bottle.equivalents).toFixed(1),
      ]);
    });
  });

  it("normality: grams for 0.1 N", () => {
    for (const [name, factor, weight, grams] of rowsOf(normality)) {
      const { formula, factor: real } = REACTIONS.find(
        ({ label }) => label === name,
      )!;
      const mass = readSubstance(formula).mass!;
      expect(String(real), name).toBe(factor);
      expect((mass / real).toFixed(2), name).toBe(weight);
      expect(massForNormality(0.1, 1, mass, real).toFixed(3), name).toBe(grams);
    }
  });

  it("buffers: grams of phosphate", () => {
    const [phosphate] = BUFFERS;
    for (const [ph, first, second] of rowsOf(buffers)) {
      const { amounts } = planBuffer(
        phosphate,
        phosphate.recipes[0],
        Number(ph),
        0.1,
        25,
      )!;
      expect((amounts[0] * readSubstance("KH2PO4").mass!).toFixed(3), ph).toBe(
        first,
      );
      expect((amounts[1] * readSubstance("K2HPO4").mass!).toFixed(3), ph).toBe(
        second,
      );
    }
  });
});
