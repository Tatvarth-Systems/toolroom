import { describe, expect, it } from "vitest";

import { readSubstance } from "../_kit/substance";
import {
  amineEquivalent,
  mixEew,
  partsByVolume,
  partsPerHundred,
  splitBatch,
} from "./logic";

// Olin's North America epoxy resin guide, page 3, read 2026-12-30.
describe("epoxy and hardener", () => {
  it("matches the example for DETA", () => {
    const ahew = amineEquivalent(readSubstance("C4H13N3").mass!, 5);
    expect(ahew).toBeCloseTo(20.6, 1);
    expect(partsPerHundred(20.6, 189)).toBeCloseTo(10.9, 1);
  });

  it("matches the example for a filled mix", () => {
    const { total, equivalents, eew } = mixEew([
      { parts: 100, eew: 189 },
      { parts: 100, eew: 240 },
      { parts: 30, eew: 130 },
      { parts: 230 },
    ]);
    expect(total).toBe(460);
    expect(equivalents).toBeCloseTo(1.176, 2);
    expect(Math.round(eew!)).toBe(391);
    expect(partsPerHundred(20.6, eew!)).toBeCloseTo(5.27, 2);
  });

  it("has no answer without a resin", () => {
    expect(mixEew([{ parts: 50 }]).eew).toBeUndefined();
  });

  it("splits a batch by weight and by volume", () => {
    const { resin, hardener } = splitBatch(1100, 10);
    expect(resin).toBeCloseTo(1000, 9);
    expect(hardener).toBeCloseTo(100, 9);
    expect(partsByVolume(10, 1.16, 0.95)).toBeCloseTo(12.21, 2);
  });
});
