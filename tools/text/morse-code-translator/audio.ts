/** Morse timing and sound, as plain numbers, so playback and the downloaded WAV file are the same. */

export type MorseTiming = {
  /** Speed of each character, in words per minute (PARIS standard). */
  wpm: number;
  /** Slower overall speed with wider gaps between characters and words (Farnsworth); same as wpm for none. */
  spacingWpm: number;
};

/** A stretch of tone or silence, in milliseconds. */
export type Signal = { on: boolean; ms: number };

/** Lengths of a dot and of the gaps between letters and words, in milliseconds. */
export const unitLengths = ({ wpm, spacingWpm }: MorseTiming) => {
  const dot = 1200 / wpm;
  const effective = Math.min(spacingWpm, wpm);
  if (effective >= wpm) return { dot, letterGap: 3 * dot, wordGap: 7 * dot };
  // Farnsworth: the 19 units of spacing in PARIS take the time left over at the slower speed.
  const spacing = ((60 * wpm - 37.2 * effective) / (wpm * effective)) * 1000;
  return { dot, letterGap: (3 * spacing) / 19, wordGap: (7 * spacing) / 19 };
};

/** Turns Morse ("... --- / ...") into tones and silences. */
export const morseSignals = (morse: string, timing: MorseTiming): Signal[] => {
  const { dot, letterGap, wordGap } = unitLengths(timing);
  const signals: Signal[] = [];
  /** Adds silence, merging it with silence already at the end. */
  const gap = (ms: number) => {
    const last = signals.at(-1);
    if (!last) return;
    if (last.on) signals.push({ on: false, ms });
    else last.ms = Math.max(last.ms, ms);
  };
  const words = morse
    .replace(/[·•∙]/g, ".")
    .replace(/[−–—_]/g, "-")
    .split(/\s*[/|\n]\s*/)
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .filter((code) => /^[.-]+$/.test(code)),
    )
    .filter((word) => word.length);
  words.forEach((word, w) => {
    if (w) gap(wordGap);
    word.forEach((code, c) => {
      if (c) gap(letterGap);
      [...code].forEach((mark, m) => {
        if (m) gap(dot);
        signals.push({ on: true, ms: mark === "." ? dot : 3 * dot });
      });
    });
  });
  return signals;
};

/** Total length of a run of signals, in milliseconds. */
export const signalLength = (signals: readonly Signal[]): number =>
  signals.reduce((total, signal) => total + signal.ms, 0);

/** Makes the sound of the signals as samples between -1 and 1, with soft edges so tones don't click. */
export const renderSamples = (
  signals: readonly Signal[],
  frequency: number,
  sampleRate: number,
): Float32Array<ArrayBuffer> => {
  const samples = new Float32Array(
    Math.ceil((signalLength(signals) / 1000) * sampleRate),
  );
  const ramp = Math.round(0.005 * sampleRate);
  let at = 0;
  for (const signal of signals) {
    const length = Math.round((signal.ms / 1000) * sampleRate);
    if (signal.on) {
      const edge = Math.min(ramp, Math.floor(length / 2));
      for (let i = 0; i < length && at + i < samples.length; i++) {
        const fade =
          i < edge ? i / edge : i >= length - edge ? (length - i) / edge : 1;
        samples[at + i] =
          0.6 *
          Math.sin((2 * Math.PI * frequency * i) / sampleRate) *
          (0.5 - 0.5 * Math.cos(Math.PI * fade));
      }
    }
    at += length;
  }
  return samples;
};

/** Writes samples as a 16-bit mono WAV file. */
export const encodeWav = (
  samples: Float32Array,
  sampleRate: number,
): Uint8Array<ArrayBuffer> => {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  /** Writes ASCII text at a position. */
  const text = (at: number, value: string) =>
    [...value].forEach((char, i) => view.setUint8(at + i, char.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, i) =>
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 0x7fff, true),
  );
  return bytes;
};
