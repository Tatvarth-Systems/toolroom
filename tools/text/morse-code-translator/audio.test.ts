import { describe, expect, it } from "vitest";

import {
  encodeWav,
  morseSignals,
  renderSamples,
  signalLength,
  unitLengths,
} from "./audio";

const STANDARD = { wpm: 20, spacingWpm: 20 };

describe("unitLengths", () => {
  it("uses the PARIS standard", () => {
    expect(unitLengths(STANDARD)).toEqual({
      dot: 60,
      letterGap: 180,
      wordGap: 420,
    });
  });

  it("stretches only the gaps for Farnsworth spacing", () => {
    const slow = unitLengths({ wpm: 20, spacingWpm: 10 });
    expect(slow.dot).toBe(60);
    expect(slow.letterGap).toBeGreaterThan(180);
    // PARIS at 10 wpm overall takes 6 seconds: 31 units of marks at 60 ms plus 19 units of spacing.
    expect(31 * 60 + (19 / 3) * slow.letterGap).toBeCloseTo(6000, 5);
  });
});

describe("morseSignals", () => {
  it("times dots, dashes and gaps", () => {
    expect(morseSignals(".- / -", STANDARD)).toEqual([
      { on: true, ms: 60 },
      { on: false, ms: 60 },
      { on: true, ms: 180 },
      { on: false, ms: 420 },
      { on: true, ms: 180 },
    ]);
  });

  it("takes 50 units for PARIS and a word gap", () => {
    const signals = morseSignals(".--. .- .-. .. ...", STANDARD);
    expect(signalLength(signals) + 420).toBe(50 * 60);
  });
});

describe("renderSamples and encodeWav", () => {
  it("makes a tone the length of the signals, silent in the gaps", () => {
    const samples = renderSamples(morseSignals(". .", STANDARD), 600, 8000);
    expect(samples.length).toBe(Math.ceil(0.3 * 8000));
    expect(Math.max(...samples.slice(0, 480))).toBeGreaterThan(0.5);
    expect(samples.slice(480, 1920).every((sample) => sample === 0)).toBe(true);
  });

  it("writes a valid WAV header", () => {
    const wav = encodeWav(new Float32Array([0, 1, -1]), 8000);
    const text = (from: number, to: number) =>
      String.fromCharCode(...wav.slice(from, to));
    expect(text(0, 4)).toBe("RIFF");
    expect(text(8, 16)).toBe("WAVEfmt ");
    expect(wav.length).toBe(50);
    const view = new DataView(wav.buffer);
    expect(view.getUint32(24, true)).toBe(8000);
    expect(view.getInt16(46, true)).toBe(0x7fff);
  });
});
