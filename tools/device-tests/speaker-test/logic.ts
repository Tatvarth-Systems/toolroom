/** Pitch at a point of a sweep, from 0 to 1. Every octave takes the same time. */
export const sweepAt = (from: number, to: number, share: number): number =>
  from * (to / from) ** Math.min(1, Math.max(0, share));

/** Writes a pitch, such as "63 Hz" or "12.5 kHz". */
export const pitchText = (hertz: number): string =>
  hertz < 1000
    ? `${Math.round(hertz)} Hz`
    : `${(hertz / 1000).toFixed(hertz < 10_000 ? 2 : 1).replace(/\.?0+$/, "")} kHz`;

export const SWEEPS = [
  {
    value: "all",
    label: "Whole range",
    from: 20,
    to: 20_000,
    seconds: 30,
    look: "The sound should rise evenly, without gaps, rattling or jumps.",
  },
  {
    value: "bass",
    label: "Bass",
    from: 20,
    to: 200,
    seconds: 20,
    look: "Mark the point where you begin to hear a clear tone. That is where your bass starts.",
  },
  {
    value: "treble",
    label: "Treble",
    from: 5000,
    to: 20_000,
    seconds: 20,
    look: "Mark the point where the tone vanishes. For most adults that is their own hearing.",
  },
] as const;
export type Sweep = (typeof SWEEPS)[number];
