import { describe, expect, it } from "vitest";

import {
  describeDuration,
  FAST_GUESSES,
  secondsToGuess,
} from "../_kit/guess-time";
import {
  characterPools,
  COMMON_SYMBOLS,
  generatePassword,
  generatePasswords,
  passwordBits,
  type PasswordOptions,
} from "./logic";

const ALL: PasswordOptions = {
  length: 16,
  sets: ["upper", "lower", "digits", "symbols"],
  commonSymbols: false,
  skipLookAlikes: false,
  exclude: "",
};

describe("generatePassword", () => {
  it("always holds every chosen kind, even when short", () => {
    for (const password of generatePasswords({ ...ALL, length: 8 }, 300)) {
      expect(password).toHaveLength(8);
      expect(password).toMatch(/[A-Z]/);
      expect(password).toMatch(/[a-z]/);
      expect(password).toMatch(/\d/);
      expect(password).toMatch(/[^A-Za-z\d]/);
    }
  });

  it("leaves out look-alikes and excluded characters", () => {
    const options = {
      ...ALL,
      length: 64,
      skipLookAlikes: true,
      exclude: "$aZ",
    };
    for (const password of generatePasswords(options, 50))
      expect(password).not.toMatch(/[0Oo1lI|$aZ]/);
  });

  it("keeps to the common symbols", () => {
    const options: PasswordOptions = {
      ...ALL,
      sets: ["symbols"],
      commonSymbols: true,
    };
    const allowed = new Set(COMMON_SYMBOLS);
    expect([...generatePassword(options)].every((c) => allowed.has(c))).toBe(
      true,
    );
  });

  it("copes with nothing to choose from", () => {
    expect(generatePassword({ ...ALL, sets: [] })).toBe("");
    const digits = { ...ALL, sets: ["digits"] as const, exclude: "0123456789" };
    expect(characterPools(digits)).toEqual([]);
    expect(generatePassword(digits)).toBe("");
    expect(passwordBits(digits)).toBe(0);
  });
});

describe("passwordBits", () => {
  it("counts plain random strings exactly", () => {
    expect(passwordBits({ ...ALL, sets: ["digits"], length: 8 })).toBe(26);
    expect(passwordBits({ ...ALL, sets: ["lower"], length: 16 })).toBe(75);
  });

  it("matches a full count for a small case", () => {
    // 2 kinds of 10 and 26 characters, 8 long: 36^8 - 26^8 - 10^8 passwords.
    const options: PasswordOptions = {
      ...ALL,
      sets: ["lower", "digits"],
      length: 8,
    };
    expect(passwordBits(options)).toBe(
      Math.floor(Math.log2(36 ** 8 - 26 ** 8 - 10 ** 8)),
    );
  });

  it("matches the figures in the article", () => {
    expect(
      [8, 12, 16, 20].map((length) => passwordBits({ ...ALL, length })),
    ).toEqual([50, 77, 103, 129]);
    const plain = { ...ALL, sets: ["upper", "lower", "digits"] as const };
    expect(
      [8, 12, 16, 20].map((length) => passwordBits({ ...plain, length })),
    ).toEqual([47, 71, 95, 119]);
  });

  it("matches the times in the article", () => {
    /** Returns the average time to guess a password of some length. */
    const time = (length: number, sets: PasswordOptions["sets"]) =>
      describeDuration(
        secondsToGuess(passwordBits({ ...ALL, sets, length }), FAST_GUESSES),
      );
    expect(
      [8, 12, 16].map((length) => time(length, ["upper", "lower", "digits"])),
    ).toEqual(["2 hours", "4 thousand years", "more than a billion years"]);
    expect([8, 12, 16].map((length) => time(length, ALL.sets))).toEqual([
      "16 hours",
      "239 thousand years",
      "more than a billion years",
    ]);
  });
});
