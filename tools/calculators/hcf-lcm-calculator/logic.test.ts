import { describe, expect, it } from "vitest";

import {
  calculateHcfLcm,
  primeFactors,
  readWholeNumbers,
  writeFactors,
} from "./logic";

describe("calculateHcfLcm", () => {
  it.each([
    [[12, 18], "6", "36"],
    [[12, 18, 30], "6", "180"],
    [[48, 18], "6", "144"],
    [[360, 240], "120", "720"],
    [[6, 8, 12], "2", "24"],
    [[4, 6, 8], "2", "24"],
    [[8, 15], "1", "120"],
    [[7, 7], "7", "7"],
    [[1, 5], "1", "5"],
  ])("%j", (numbers, highest, lowest) => {
    const result = calculateHcfLcm(numbers);
    expect(String(result.hcf)).toBe(highest);
    expect(String(result.lcm)).toBe(lowest);
    expect(new Set(result.steps.map((step) => step.label)).size).toBe(
      result.steps.length,
    );
  });

  it("keeps very long multiples exact", () => {
    expect(String(calculateHcfLcm([999999999989, 999999999961]).lcm)).toBe(
      String(BigInt(999999999989) * BigInt(999999999961)),
    );
  });
});

describe("primeFactors", () => {
  it("splits numbers and spots primes", () => {
    expect(writeFactors(primeFactors(360))).toBe("2³ × 3² × 5");
    expect(primeFactors(97)).toEqual([{ prime: 97, power: 1 }]);
    expect(writeFactors(primeFactors(1))).toBe("1");
    expect(writeFactors(primeFactors(1024))).toBe("2¹⁰");
  });
});

describe("readWholeNumbers", () => {
  it("reads lists and explains problems", () => {
    expect(readWholeNumbers("12, 18 30").numbers).toEqual([12, 18, 30]);
    expect(readWholeNumbers("12,18").numbers).toEqual([12, 18]);
    expect(readWholeNumbers("")).toEqual({});
    expect(readWholeNumbers("12").error).toMatch(/two/);
    expect(readWholeNumbers("12 1.5").error).toMatch(/whole/);
    expect(readWholeNumbers("12 0").error).toMatch(/1 or more/);
    expect(readWholeNumbers("12 abc").error).toContain("abc");
    expect(readWholeNumbers("12 9999999999999").error).toMatch(/trillion/);
    expect(readWholeNumbers("1 ".repeat(21)).error).toMatch(/20/);
  });
});
