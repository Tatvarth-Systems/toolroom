export const PHASES = {
  focus: "Focus",
  short: "Short break",
  long: "Long break",
} as const;

export type Phase = keyof typeof PHASES;

/** Finds what follows a phase, given how many focus rounds are finished, that one included. */
export const phaseAfter = (
  phase: Phase,
  finished: number,
  perSet: number,
): Phase =>
  phase !== "focus" ? "focus" : finished % perSet === 0 ? "long" : "short";

/** Adds up a full set in minutes: every focus round, the short breaks between them and the long break. */
export const setLength = (
  focus: number,
  short: number,
  long: number,
  perSet: number,
): number => focus * perSet + short * (perSet - 1) + long;
