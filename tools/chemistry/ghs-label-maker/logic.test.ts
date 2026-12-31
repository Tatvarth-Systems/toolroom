import { describe, expect, it } from "vitest";

import { roughMeasure } from "@/tools/office/_kit/draw";

import { placeLabels, STOCKS } from "../_kit/label-sheet";
import { ADVICE, HAZARDS } from "./hazards";
import {
  drawLabel,
  labelText,
  needsMarkInUs,
  pictogramsOf,
  readAdvice,
  readHazards,
  signalOf,
  suggestAdvice,
  usualSide,
  variantsOf,
  type Label,
} from "./logic";

/** Takes the first entry of each code. */
const pick = (codes: string) =>
  readHazards(codes).found.map(({ options }) => options[0]);

describe("hazard data", () => {
  it("has a text for every precautionary code", () => {
    for (const { code, advice } of HAZARDS)
      for (const one of advice.split(" ").filter(Boolean))
        expect(ADVICE[one], `${code} ${one}`).toBeTruthy();
  });

  it("gives strong signs only with a signal word", () => {
    for (const { code, pictograms, signal } of HAZARDS)
      if (pictograms.some((number) => number !== 9))
        expect(signal, code).toBeTruthy();
  });
});

describe("readHazards", () => {
  it("reads codes from a data sheet", () => {
    const { found, unknown } = readHazards(
      "Flam. Liq. 2 H225; Eye Irrit. 2 H319, STOT SE 3 H336 EUH066 H999 H302 + H312",
    );
    expect(found.map(({ code }) => code)).toEqual([
      "H225",
      "H319",
      "H336",
      "H302",
      "H312",
    ]);
    expect(unknown).toEqual(["H999", "EUH066"]);
  });

  it("asks for the category only where the label changes", () => {
    const [solid, oxidizer, corrosive] = readHazards("H228 H272 H314").found;
    expect(variantsOf(solid)).toHaveLength(2);
    expect(variantsOf(oxidizer)).toHaveLength(2);
    expect(variantsOf(corrosive)).toHaveLength(1);
  });
});

describe("signs and signal word", () => {
  it("labels acetone and methanol as their data sheets do", () => {
    // Harmonised EU entries: acetone GHS02 GHS07 Danger, methanol GHS02 GHS06 GHS08 Danger.
    const acetone = pick("H225 H319 H336");
    expect(pictogramsOf(acetone)).toEqual([2, 7]);
    expect(signalOf(acetone)).toBe("Danger");
    expect(pictogramsOf(pick("H225 H301 H311 H331 H370"))).toEqual([2, 6, 8]);
  });

  it("drops the exclamation mark where a stronger sign covers it", () => {
    expect(pictogramsOf(pick("H301 H312"))).toEqual([6]);
    expect(pictogramsOf(pick("H314 H319"))).toEqual([5]);
    expect(pictogramsOf(pick("H334 H317 H315"))).toEqual([8]);
    // Harmful and airway irritation are not covered by corrosion.
    expect(pictogramsOf(pick("H314 H335"))).toEqual([5, 7]);
    expect(pictogramsOf(pick("H350 H317"))).toEqual([7, 8]);
  });

  it("shows no exclamation mark beside the skull, except in the US", () => {
    for (const codes of ["H301 H317", "H301 H319", "H331 H317 H319"]) {
      expect(pictogramsOf(pick(codes))).toEqual([6]);
      expect(needsMarkInUs(pick(codes))).toBe(true);
    }
    expect(needsMarkInUs(pick("H301 H312"))).toBe(false);
    expect(needsMarkInUs(pick("H315"))).toBe(false);
  });

  it("knows both signal words of H242", () => {
    const [heating] = readHazards("H242").found;
    expect(variantsOf(heating).map(({ signal }) => signal)).toEqual([
      "Danger",
      "Warning",
    ]);
  });

  it("has no signal word for the weaker water hazards", () => {
    expect(signalOf(pick("H411"))).toBeUndefined();
    expect(signalOf(pick("H400 H411"))).toBe("Warning");
  });
});

describe("advice", () => {
  it("drops words for special cases", () => {
    expect(labelText(ADVICE["P303+P361+P353"])).toBe(
      "IF ON SKIN (or hair): Take off immediately all contaminated clothing. Rinse skin with water.",
    );
    expect(labelText(ADVICE.P411)).toContain("... °C/...°F");
    expect(labelText(ADVICE.P310)).toBe(
      "Immediately call a POISON CENTER/doctor.",
    );
    expect(readAdvice("P301+P310").unknown).toEqual([]);
    expect(labelText(ADVICE.P280)).not.toContain("...");
  });

  it("reads codes, joined codes and own words", () => {
    const { lines, unknown } = readAdvice(
      "P210, P305 + P351 + P338\nP501 Dispose of contents through a licensed waste firm\nP999",
    );
    expect(lines.map(({ code }) => code)).toEqual([
      "P210",
      "P305+P351+P338",
      "P501",
    ]);
    expect(lines[2].text).toBe(
      "Dispose of contents through a licensed waste firm",
    );
    expect(unknown).toEqual(["P999"]);
    expect(readAdvice("P501").lines[0].hasGap).toBe(true);
  });

  it("suggests no more than six and never both ways to avoid breathing it", () => {
    const codes = suggestAdvice(pick("H330 H332 H314 H225 H350"));
    expect(codes).toHaveLength(6);
    expect(codes).not.toContain("P261");
  });
});

const LABEL: Label = {
  product: "Acetone",
  identifier: "CAS 67-64-1",
  signal: "Danger",
  pictograms: [2, 7],
  hazards: pick("H225 H319 H336").map(({ text }) => `${text}.`),
  advice: readAdvice("P210 P280 P305+P351+P338").lines.map(({ text }) => text),
  supplier: "Example Chemicals, 12 Industrial Estate, Pune 411001",
  quantity: "2.5 L",
  batch: "A-104",
};

describe("drawLabel", () => {
  it("fits a usual label and keeps the signs large", () => {
    const drawn = drawLabel(LABEL, { width: 105, height: 74 }, roughMeasure);
    expect(drawn.fits).toBe(true);
    expect(drawn.side).toBeGreaterThanOrEqual(16);
    expect(drawn.size).toBeGreaterThanOrEqual(2);
  });

  it("says so when the label is too small", () => {
    expect(drawLabel(LABEL, { width: 38, height: 21 }, roughMeasure).fits).toBe(
      false,
    );
  });

  it("starts from a fifteenth of the label", () => {
    expect(usualSide({ width: 74, height: 52 })).toBe(16);
    // The EU asks for 23, 32 and 46 mm on its larger labels.
    expect(usualSide({ width: 105, height: 74 })).toBe(23);
    expect(usualSide({ width: 148, height: 105 })).toBe(32);
    expect(usualSide({ width: 210, height: 148 })).toBe(46);
  });

  it("escapes what people type", () => {
    const { svg } = drawLabel(
      { ...LABEL, product: "<b>&" },
      { width: 105, height: 74 },
      roughMeasure,
    );
    expect(svg).toContain("&lt;b&gt;&amp;");
  });
});

describe("placeLabels", () => {
  it("starts after used labels and adds sheets", () => {
    const sheets = placeLabels(Array(20).fill("<g/>"), STOCKS["a4-8"], 6);
    expect(sheets).toHaveLength(4);
    expect(sheets[0].svg.match(/<g\/>/g)).toHaveLength(2);
  });

  it("keeps every stock on its paper", () => {
    for (const stock of Object.values(STOCKS)) {
      const [width, height] =
        stock.paper === "a4" ? [210, 297] : [215.9, 279.4];
      expect(
        stock.columns * stock.width + (stock.columns - 1) * stock.gap,
      ).toBeLessThanOrEqual(width);
      expect(stock.rows * stock.height).toBeLessThanOrEqual(height);
    }
  });
});
