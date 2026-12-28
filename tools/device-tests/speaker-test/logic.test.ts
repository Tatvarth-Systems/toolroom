import { describe, expect, it } from "vitest";

import { pitchText, sweepAt, SWEEPS } from "./logic";

describe("sweep", () => {
  it("gives every octave the same time", () => {
    expect(sweepAt(100, 400, 0.5)).toBeCloseTo(200);
    expect(sweepAt(20, 20_000, 0)).toBe(20);
    expect(sweepAt(20, 20_000, 2)).toBeCloseTo(20_000);
  });
  it("writes pitches as people read them", () => {
    expect(pitchText(62.6)).toBe("63 Hz");
    expect(pitchText(1000)).toBe("1 kHz");
    expect(pitchText(5250)).toBe("5.25 kHz");
    expect(pitchText(12_500)).toBe("12.5 kHz");
    expect(pitchText(20_000)).toBe("20 kHz");
  });
});

describe("examples on the page", () => {
  it("has the range and the length right", () =>
    expect(SWEEPS[0]).toMatchObject({ from: 20, to: 20_000, seconds: 30 }));
});
