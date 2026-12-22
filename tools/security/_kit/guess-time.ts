/** Guesses per second that graphics cards manage against passwords stored with a fast hash. */
export const FAST_GUESSES = 1e10;

const UNITS = [
  { name: "second", seconds: 1 },
  { name: "minute", seconds: 60 },
  { name: "hour", seconds: 3600 },
  { name: "day", seconds: 86_400 },
  { name: "month", seconds: 2_629_800 },
  { name: "year", seconds: 31_557_600 },
] as const;

const YEAR = 31_557_600;

/** Says a length of time in rounded, everyday words, e.g. 7300 → "2 hours". */
export const describeDuration = (seconds: number): string => {
  if (seconds < 1) return "less than a second";
  const years = seconds / YEAR;
  if (years >= 1e9) return "more than a billion years";
  if (years >= 1e6) return `${Math.round(years / 1e6)} million years`;
  if (years >= 1e3) return `${Math.round(years / 1e3)} thousand years`;
  const unit = UNITS.findLast((item) => seconds >= item.seconds) ?? UNITS[0];
  const count = Math.round(seconds / unit.seconds);
  return `${count} ${unit.name}${count === 1 ? "" : "s"}`;
};

/** Returns the seconds needed on average, half of all tries, to guess something with this many bits. */
export const secondsToGuess = (bits: number, perSecond: number): number =>
  2 ** (bits - 1) / perSecond;

export type StrengthLevel = 0 | 1 | 2 | 3 | 4;

export const STRENGTH_NAMES: Record<StrengthLevel, string> = {
  0: "Very weak",
  1: "Weak",
  2: "Fair",
  3: "Strong",
  4: "Very strong",
};

/** Grades something chosen at random by its bits. Only right for random choices, never for what a person made up. */
export const levelFromBits = (bits: number): StrengthLevel => {
  if (bits < 36) return 0;
  if (bits < 50) return 1;
  if (bits < 65) return 2;
  return bits < 90 ? 3 : 4;
};
