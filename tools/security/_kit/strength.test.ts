import { describe, expect, it } from "vitest";

import { describeDuration, STRENGTH_NAMES } from "./guess-time";
import { checkStrength } from "./strength";

/** Joins the reasons given for a password. */
const reasons = (password: string, own?: string[]): string =>
  checkStrength(password, own)
    .weaknesses.map(({ text }) => text)
    .join(" ");

describe("checkStrength", () => {
  it.each([
    "password",
    "qwerty123",
    "P@ssw0rd1",
    "abcabcabc",
    "9876543210",
    "15081995",
  ])("grades %s as very weak", (password) =>
    expect(checkStrength(password).level).toBe(0),
  );

  it("knows common Indian names and phrases", () => {
    expect(checkStrength("Rahul@123").level).toBeLessThan(2);
    expect(checkStrength("JaiHind@1947").level).toBeLessThan(2);
    expect(reasons("Rahul@123")).toContain("common");
  });

  it("says what is wrong", () => {
    expect(reasons("P@ssw0rd1")).toContain("look-alikes");
    expect(reasons("15081995")).toContain("date");
    expect(reasons("Rahul@123")).toContain("most common shape");
    expect(reasons("Darjeeling7", ["darjeeling"])).toContain("about you");
  });

  it("judges random passwords by the characters in use, like the generator does", () => {
    const eight = checkStrength("kX9#mQ2$");
    const sixteen = checkStrength("kX9#mQ2$vL7!pR4z");
    expect(eight.level).toBe(2);
    expect(sixteen.level).toBe(4);
    expect(sixteen.kind).toBe("random");
    expect(sixteen.weaknesses).toEqual([]);
    expect(sixteen.seconds.fastHash).toBeGreaterThan(1e9 * 31_557_600);
  });

  it("judges phrases by their words, like the passphrase generator does", () => {
    const four = checkStrength("plant-orbit-velvet-mango");
    expect(four).toMatchObject({ kind: "phrase", level: 2, weaknesses: [] });
    expect(describeDuration(four.seconds.fastHash)).toBe("2 days");
    expect(checkStrength("gravel-untie-pond-sixfold-email-crisp").level).toBe(
      3,
    );
    expect(checkStrength("one two three").level).toBeLessThan(2);
  });

  it("matches the examples in the articles", () => {
    /** Returns the grade and the time after a poorly protected leak. */
    const verdict = (password: string) => {
      const { level, seconds } = checkStrength(password);
      return [STRENGTH_NAMES[level], describeDuration(seconds.fastHash)];
    };
    expect(verdict("P@ssw0rd1")).toEqual(["Very weak", "less than a second"]);
    expect(verdict("Rahul@123")).toEqual(["Weak", "less than a second"]);
    expect(verdict("Mumbai@2024")).toEqual(["Weak", "less than a second"]);
    expect(verdict("Tr0ub4dour&3")).toEqual(["Fair", "21 seconds"]);
    expect(verdict("x7Kp2mQz")).toEqual(["Weak", "3 hours"]);
    expect(verdict("kX9#mQ2$vL7!")).toEqual(["Strong", "856 thousand years"]);
  });

  it("handles one character, other scripts and very long input", () => {
    expect(checkStrength("a").level).toBe(0);
    expect(checkStrength("नमस्ते").level).toBeLessThan(4);
    expect(checkStrength("x".repeat(5000)).level).toBeLessThan(3);
  });
});
