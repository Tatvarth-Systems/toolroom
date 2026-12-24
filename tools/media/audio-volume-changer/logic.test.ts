import { describe, expect, it } from "vitest";

import { describeLevels, writeGain } from "./logic";

const QUIET = { loudness: -26.04, peak: -8 };

describe("describeLevels", () => {
  it("tells the gain that a loudness needs", () => {
    expect(describeLevels(QUIET, { by: "target", loudness: -23 })).toBe(
      "Now -26 LUFS, peak -8 dB. +3 dB",
    );
    expect(describeLevels(QUIET, { by: "target", loudness: -14 })).toMatch(
      /\+12 dB, peaks are held back$/,
    );
    expect(describeLevels(QUIET, { by: "peak" })).toMatch(/\+7 dB$/);
  });

  it("warns only when sound will really distort", () => {
    /** Describes an unprotected change. */
    const plain = (decibels: number) =>
      describeLevels(QUIET, { by: "step", decibels, protect: false });
    expect(plain(7.5)).not.toMatch(/distort/);
    expect(plain(9)).toMatch(/distort/);
    expect(plain(-6)).toMatch(/-6 dB$/);
  });

  it("knows silence", () => {
    expect(
      describeLevels({ loudness: -Infinity, peak: -Infinity }, { by: "peak" }),
    ).toMatch(/silence/);
  });
});

describe("writeGain", () => {
  it("adds a sign", () => {
    expect([writeGain(3), writeGain(-2.25), writeGain(0)]).toEqual([
      "+3 dB",
      "-2.2 dB",
      "0 dB",
    ]);
  });
});
