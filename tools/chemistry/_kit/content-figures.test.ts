import { describe, expect, it } from "vitest";

import { content as fuel } from "@/tools/petroleum/fuel-density-calculator/content";
import {
  FUELS,
  readingAt,
} from "@/tools/petroleum/fuel-density-calculator/logic";

import { content as acid } from "../acid-dilution-calculator/content";
import { content as acidity } from "../acid-value-calculator/content";
import { FATTY_ACIDS, toAcidValue } from "../acid-value-calculator/logic";
import { content as batches } from "../batch-formula-calculator/content";
import { planBatch } from "../batch-formula-calculator/logic";
import { content as absorbance } from "../beer-lambert-calculator/content";
import { toTransmittance } from "../beer-lambert-calculator/logic";
import { content as bod } from "../bod-cod-calculator/content";
import { planSample } from "../bod-cod-calculator/logic";
import { content as buffers } from "../buffer-calculator/content";
import { BUFFERS, planBuffer } from "../buffer-calculator/logic";
import { content as cas } from "../cas-number-validator/content";
import { checkCas } from "../cas-number-validator/logic";
import { content as storage } from "../chemical-storage-compatibility-checker/content";
import {
  GROUP_BY_NAME,
  ruleOf,
} from "../chemical-storage-compatibility-checker/groups";
import { content as chlorine } from "../chlorine-dose-calculator/content";
import {
  chlorineNeeded,
  productNeeded,
} from "../chlorine-dose-calculator/logic";
import { content as standards } from "../drinking-water-standards-checker/content";
import {
  PARAMETERS,
  STANDARDS,
} from "../drinking-water-standards-checker/limits";
import { writeLimit } from "../drinking-water-standards-checker/logic";
import { content as epoxy } from "../epoxy-hardener-ratio-calculator/content";
import {
  amineEquivalent,
  AMINES,
  partsPerHundred,
} from "../epoxy-hardener-ratio-calculator/logic";
import { content as hazards } from "../ghs-label-maker/content";
import { HAZARDS } from "../ghs-label-maker/hazards";
import { SYMBOLS } from "../ghs-label-maker/symbols";
import { content as hydroxyl } from "../hydroxyl-value-calculator/content";
import {
  equivalentWeight,
  hydroxylPercent,
  isocyanateParts,
} from "../hydroxyl-value-calculator/logic";
import { content as impurities } from "../impurity-limit-calculator/content";
import { INTAKES, SOLVENTS } from "../impurity-limit-calculator/limits";
import { intakeToPpm } from "../impurity-limit-calculator/logic";
import { content as water } from "../karl-fischer-calculator/content";
import { content as bottles } from "../lab-solution-label-maker/content";
import { expiryOf } from "../lab-solution-label-maker/logic";
import { content as scaling } from "../langelier-index-calculator/content";
import { readScaling } from "../langelier-index-calculator/logic";
import { content as kinetic } from "../mean-kinetic-temperature-calculator/content";
import { meanKinetic } from "../mean-kinetic-temperature-calculator/logic";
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
import { content as soap } from "../saponification-value-calculator/content";
import {
  alkaliFor,
  middleOf,
  OILS,
} from "../saponification-value-calculator/logic";
import { content as smiles } from "../smiles-viewer/content";
import { readSmiles } from "../smiles-viewer/logic";
import { content as suitability } from "../system-suitability-calculator/content";
import { permittedRsd } from "../system-suitability-calculator/logic";
import { content as titration } from "../titration-calculator/content";
import { ASSAYS, gramsFound } from "../titration-calculator/logic";
import { content as viscosity } from "../viscosity-index-calculator/content";
import { viscosityIndex } from "../viscosity-index-calculator/logic";
import { content as analysis } from "../water-analysis-checker/content";
import { IONS } from "../water-analysis-checker/logic";
import { content as hardness } from "../water-hardness-calculator/content";
import { HARDNESS_UNITS } from "../water-hardness-calculator/logic";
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

  it("hardness: one value in every unit", () => {
    const sizes = ["dh", "fh", "e", "gpg"].map(
      (unit) => HARDNESS_UNITS.find(({ value }) => value === unit)!.size,
    );
    for (const [value, ...others] of rowsOf(hardness))
      sizes.forEach((size, index) =>
        expect((Number(value) / size).toFixed(size === 10 ? 0 : 1), value).toBe(
          others[index],
        ),
      );
  });

  it("scaling: the example at two temperatures", () => {
    const text = JSON.stringify(scaling);
    const water = { ph: 7.6, solids: 395, calcium: 155, alkalinity: 190 };
    for (const temperature of [25, 60])
      expect(text).toContain(
        `+${readScaling({ ...water, temperature }).langelier.toFixed(2)}`,
      );
  });

  it("water analysis: equivalent weights", () => {
    for (const [name, form, weight] of rowsOf(analysis)) {
      const ion = IONS.find(({ label }) => label === name)!;
      const { equivalent } = ion.forms.find(({ label }) => label === form)!;
      expect(equivalent.toFixed(2), name).toBe(weight);
    }
  });

  it("BOD: sample for a bottle", () => {
    for (const [expected, least, most] of rowsOf(bod)) {
      const plan = planSample(Number(expected), 300, 8);
      expect(plan.least, expected).toBeCloseTo(Number(least), 9);
      expect(plan.most, expected).toBeCloseTo(Number(most), 9);
    }
  });

  it("drinking water: limits in four lists", () => {
    for (const [name, ...limits] of rowsOf(standards)) {
      const parameter = PARAMETERS.find(({ label }) => label === name)!;
      expect(
        STANDARDS.map(({ value }) => writeLimit(parameter, value)),
        name,
      ).toEqual(limits);
    }
  });

  it("chlorine: product for 1,000 litres", () => {
    for (const [dose, ...amounts] of rowsOf(chlorine))
      [30, 65, 10].forEach((percent, index) =>
        expect(
          Number(
            productNeeded(
              chlorineNeeded(1000, Number.parseFloat(dose)),
              percent,
            ).toPrecision(3),
          ),
          dose,
        ).toBe(Number.parseFloat(amounts[index])),
      );
  });

  it("acid value: from free fatty acid", () => {
    const factors = ["oleic", "palmitic", "lauric"].map(
      (acid) => FATTY_ACIDS.find(({ value }) => value === acid)!.factor,
    );
    for (const [percent, ...values] of rowsOf(acidity))
      expect(
        factors.map((factor) =>
          toAcidValue(Number.parseFloat(percent), factor).toFixed(2),
        ),
        percent,
      ).toEqual(values);
  });

  it("soap: alkali for 1 kg of oil", () => {
    for (const [name, range, ...amounts] of rowsOf(soap)) {
      const oil = OILS.find(({ label }) => label === name)!;
      expect(`${oil.least}–${oil.most}`, name).toBe(range);
      const oils = [{ grams: 1000, value: middleOf(oil) }];
      expect(
        (["naoh", "koh"] as const).map(
          (alkali) => `${alkaliFor(oils, alkali).toFixed(1)} g`,
        ),
        name,
      ).toEqual(amounts);
    }
  });

  it("hydroxyl value: weights and isocyanate", () => {
    for (const [value, ...figures] of rowsOf(hydroxyl)) {
      const number = Number(value);
      const { parts } = isocyanateParts({
        hydroxyl: number,
        nco: 31,
        index: 100,
      });
      expect(
        [
          equivalentWeight(number).toFixed(0),
          `${hydroxylPercent(number).toFixed(2)}%`,
          parts.toFixed(1),
        ],
        value,
      ).toEqual(figures);
    }
  });

  it("epoxy: common amines", () => {
    const rows = rowsOf(epoxy);
    expect(rows).toHaveLength(AMINES.length);
    AMINES.forEach(({ label, formula, hydrogens }, index) => {
      const weight = amineEquivalent(readSubstance(formula).mass!, hydrogens);
      expect(rows[index]).toEqual([
        label,
        String(hydrogens),
        weight.toFixed(1),
        partsPerHundred(weight, 190).toFixed(1),
      ]);
    });
  });

  it("fuel: readings at other temperatures", () => {
    for (const [celsius, ...readings] of rowsOf(fuel))
      expect(
        [745, 830].map((at15) =>
          readingAt(at15, Number.parseFloat(celsius), "products").toFixed(1),
        ),
        celsius,
      ).toEqual(readings);
    const text = JSON.stringify(fuel);
    for (const { value, range } of FUELS)
      if (range) expect(text, value).toContain(`${range[0]} to ${range[1]}`);
  });

  it("system suitability: permitted RSD", () => {
    for (const [limit, ...figures] of rowsOf(suitability))
      expect(
        [3, 4, 5, 6].map((count) =>
          permittedRsd(Number.parseFloat(limit), count)?.toFixed(2),
        ),
        limit,
      ).toEqual(figures);
  });

  it("impurities: nitrosamines by dose, and solvents", () => {
    const rows = rowsOf(impurities);
    const nitrosamines = rows.filter(([name]) => name.endsWith(" ng"));
    expect(nitrosamines).toHaveLength(6);
    for (const [name, ...figures] of nitrosamines) {
      const { intake } = INTAKES.find(
        ({ label }) => label.replace(" a day", "") === name,
      )!;
      expect(
        [10, 100, 500, 1000].map((dose) => String(intakeToPpm(intake!, dose))),
        name,
      ).toEqual(figures);
    }
    for (const [name, group, exposure, limit] of rows.slice(6)) {
      const solvent = SOLVENTS.find((entry) => entry.name === name)!;
      expect(
        [
          String(solvent.solventClass),
          solvent.exposure ? `${solvent.exposure} mg` : "–",
          `${solvent.ppm} ppm`,
        ],
        name,
      ).toEqual([group, exposure, limit]);
    }
  });

  it("mean kinetic temperature: warm spells", () => {
    for (const [log, average, result] of rowsOf(kinetic)) {
      const readings = [...log.matchAll(/(\d+) \w+ at (\d+)°C/g)].flatMap(
        ([, count, celsius]) =>
          Array.from({ length: Number(count) }, () => Number(celsius)),
      );
      const mean = readings.reduce((sum, t) => sum + t, 0) / readings.length;
      expect(
        [mean, meanKinetic(readings, 83.144)!].map((t) => `${t.toFixed(2)}°C`),
        log,
      ).toEqual([average, result]);
    }
  });

  it("batch formula: weights by purity", () => {
    for (const [purity, ...figures] of rowsOf(batches)) {
      const plan = planBatch(
        [{ name: "A", share: 1, purity: Number.parseFloat(purity) }],
        1,
        "parts",
      );
      const { weigh } = (plan as Exclude<typeof plan, string>).lines[0];
      expect(
        [weigh, weigh - 1].map((kg) => `${kg.toFixed(3)} kg`),
        purity,
      ).toEqual(figures);
    }
  });

  it("viscosity index: examples", () => {
    for (const [at40, at100, procedure, index] of rowsOf(viscosity)) {
      const found = viscosityIndex(Number(at40), Number(at100));
      expect([found.procedure, String(found.index)], at40).toEqual([
        procedure,
        index,
      ]);
    }
  });

  it("GHS signs: codes, names and statements", () => {
    for (const [name, sign, example] of rowsOf(hazards)) {
      const number = Number(sign.slice(-1));
      expect(SYMBOLS[number as keyof typeof SYMBOLS].name).toBe(name);
      const [code, ...words] = example.split(" ");
      const hazard = HAZARDS.find((one) => one.code === code)!;
      expect(hazard.text, code).toBe(words.join(" "));
      expect(hazard.pictograms, code).toContain(number);
    }
  });

  it("CAS numbers: names in the table and in the example", () => {
    for (const [name, number] of rowsOf(cas))
      expect(checkCas(number), name).toMatchObject({ state: "valid", name });
    expect(checkCas("7723-18-5")).toMatchObject({ expected: 4 });
  });

  it("solution label: use-by date", () => {
    const rows = Object.fromEntries(rowsOf(bottles));
    expect(expiryOf("2026-12-30", 3, "months")).toBe(rows["Use by"]);
  });

  it("storage: what to keep away from each group", () => {
    const groups = {
      "Inorganic acid": [
        "acid",
        ["base", "organicAcid", "solvent", "cyanide", "sulfide", "bleach"],
      ],
      "Nitric and perchloric acid": [
        "oxidizingAcid",
        ["solvent", "organicAcid", "base", "combustible"],
      ],
      Oxidizer: ["oxidizer", ["solvent", "organicAcid", "toxicOrganic"]],
      Hypochlorite: [
        "bleach",
        ["acid", "oxidizingAcid", "organicAcid", "solvent"],
      ],
      Alkali: ["base", ["acid", "oxidizingAcid", "organicAcid", "solvent"]],
      "Reacts with water": [
        "water",
        ["acid", "oxidizingAcid", "organicAcid", "base", "solvent", "oxidizer"],
      ],
      "Oxygen cylinder": ["oxidizingGas", ["flammableGas", "solvent"]],
    } as const;
    for (const [name] of rowsOf(storage)) {
      const [group, others] = groups[name as keyof typeof groups];
      for (const other of others)
        expect(ruleOf(group, other)?.level, `${name} ${other}`).toBe("apart");
    }
    expect(GROUP_BY_NAME.size).toBeGreaterThan(165);
  });

  it("SMILES: formulas of the examples", () => {
    const examples = rowsOf(smiles).flatMap(([, , text]) => {
      const [line, formula] = text.split(" is ");
      return [{ line, formula }];
    });
    for (const { line, formula } of examples) {
      const entry = readSmiles(line, true);
      expect("facts" in entry && entry.facts.formula, line).toBe(formula);
    }
  });
});
