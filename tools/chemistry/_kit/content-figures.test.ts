import { describe, expect, it } from "vitest";

import { content as acid } from "../acid-dilution-calculator/content";
import { content as absorbance } from "../beer-lambert-calculator/content";
import { toTransmittance } from "../beer-lambert-calculator/logic";
import { content as buffers } from "../buffer-calculator/content";
import { BUFFERS, planBuffer } from "../buffer-calculator/logic";
import { content as water } from "../karl-fischer-calculator/content";
import { content as molarity } from "../molarity-calculator/content";
import { content as normality } from "../normality-calculator/content";
import { massForNormality, REACTIONS } from "../normality-calculator/logic";
import { content as repeats } from "../replicate-results-checker/content";
import { criticalRange } from "../replicate-results-checker/logic";
import { content as limits } from "../result-rounding-and-limit-checker/content";
import {
  decide,
  readDecimal,
  roundDecimal,
  writeDecimal,
} from "../result-rounding-and-limit-checker/logic";
import { content as titration } from "../titration-calculator/content";
import { ASSAYS, gramsFound } from "../titration-calculator/logic";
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

  it("titration: mg for 1 mL of 0.1 N", () => {
    for (const [name, , weight, milligrams] of rowsOf(titration)) {
      const { formula, factor } = ASSAYS.find(
        (assay) => assay.name === name.toLowerCase(),
      )!;
      const mass = readSubstance(formula).mass!;
      expect((mass / factor).toFixed(2), name).toBe(weight);
      expect((gramsFound(1, 0.1, mass, factor) * 1000).toFixed(3), name).toBe(
        milligrams,
      );
    }
  });

  it("absorbance: light that passes", () => {
    for (const [reading, light] of rowsOf(absorbance))
      expect(`${toTransmittance(Number(reading)).toFixed(2)}%`).toBe(light);
  });

  it("water: sample for 15 mg", () => {
    for (const [percent, , sample] of rowsOf(water))
      expect(
        (Number.parseFloat(percent) / 100) * Number.parseFloat(sample) * 1000,
      ).toBeCloseTo(15, 9);
  });

  it("replicates: factor for the allowed range", () => {
    for (const [count, factor] of rowsOf(repeats))
      expect(criticalRange(Number(count), 1), count).toBe(Number(factor));
  });

  it("limits: rounded results and decisions", () => {
    const [lower, upper] = [readDecimal("98.0"), readDecimal("101.5")];
    for (const [result, rounded, decision] of rowsOf(limits)) {
      const value = roundDecimal(readDecimal(result)!, 1, "up");
      expect(writeDecimal(value)).toBe(rounded);
      expect(decide(value, { lower, upper })).toBe(decision.toLowerCase());
    }
  });
});
