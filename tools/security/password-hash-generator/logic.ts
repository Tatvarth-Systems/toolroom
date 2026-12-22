import type { HashSettings } from "../_kit/password-hash-types";

export type Method = "bcrypt" | "argon2id" | "scrypt";

export type Choice = { value: string; label: string; settings: HashSettings };

/**
 * Settings on offer. The Argon2id and scrypt minimums are those of the OWASP Password Storage
 * Cheat Sheet, checked 2026-12-23; the strongest Argon2id one is the second choice of RFC 9106.
 */
export const CHOICES: Record<Method, readonly Choice[]> = {
  bcrypt: [10, 11, 12, 13, 14].map((cost) => ({
    value: String(cost),
    label: `Cost ${cost}${{ 10: " (minimum)", 12: " (good default)" }[cost] ?? ""}`,
    settings: { method: "bcrypt", cost },
  })),
  argon2id: [
    {
      value: "19",
      label: "19 MiB, 2 passes (minimum)",
      settings: { method: "argon2id", memory: 19_456, passes: 2, lanes: 1 },
    },
    {
      value: "46",
      label: "46 MiB, 1 pass (minimum)",
      settings: { method: "argon2id", memory: 47_104, passes: 1, lanes: 1 },
    },
    {
      value: "64",
      label: "64 MiB, 3 passes, 4 lanes (stronger)",
      settings: { method: "argon2id", memory: 65_536, passes: 3, lanes: 4 },
    },
  ],
  scrypt: [
    {
      value: "17",
      label: "N=2^17, 128 MiB (first choice)",
      settings: { method: "scrypt", power: 17, lanes: 1 },
    },
    {
      value: "16",
      label: "N=2^16, 64 MiB, p=2",
      settings: { method: "scrypt", power: 16, lanes: 2 },
    },
    {
      value: "15",
      label: "N=2^15, 32 MiB, p=3",
      settings: { method: "scrypt", power: 15, lanes: 3 },
    },
  ],
};

/** The choice selected when a method is opened. */
export const DEFAULT_CHOICE: Record<Method, string> = {
  bcrypt: "12",
  argon2id: "19",
  scrypt: "17",
};

/** Finds the settings of a choice, falling back to the method's default. */
export const settingsFor = (method: Method, value: string): HashSettings =>
  (
    CHOICES[method].find((choice) => choice.value === value) ??
    CHOICES[method].find((choice) => choice.value === DEFAULT_CHOICE[method])!
  ).settings;

/** Says how long hashing took, e.g. "0.4 seconds". */
export const describeTime = (milliseconds: number): string =>
  milliseconds < 950
    ? `${Math.max(1, Math.round(milliseconds))} milliseconds`
    : `${(milliseconds / 1000).toFixed(1)} seconds`;
