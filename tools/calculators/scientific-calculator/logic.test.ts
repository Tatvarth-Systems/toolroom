import { describe, expect, it } from "vitest";

import { evaluate, formatAnswer, type AngleMode } from "./logic";

/** Works out a sum and formats it, or returns the error. */
const answer = (text: string, angle: AngleMode = "deg", ans = 0): string => {
  const result = evaluate(text, angle, ans);
  return result.ok ? formatAnswer(result.value) : `Error: ${result.error}`;
};

describe("evaluate", () => {
  it.each([
    ["2 × sin(30) + √(16)", "5"],
    ["2 + 3 × 4", "14"],
    ["(2 + 3) × 4", "20"],
    ["-2^2", "-4"],
    ["(-2)²", "4"],
    ["2^3^2", "512"],
    ["2^-2", "0.25"],
    ["1/2π", "1.57079632679"],
    ["3(4 + 1)", "15"],
    ["2e3", "2000"],
    ["2e", "5.43656365692"],
    ["10 − 4 − 3", "3"],
    ["100/10/5", "2"],
    ["0.1 + 0.2", "0.3"],
    ["0.1 + 0.2 - 0.3", "0"],
    ["200 + 10%", "220"],
    ["200 - 10%", "180"],
    ["200 × 10%", "20"],
    ["5!", "120"],
    ["-3!", "-6"],
    ["nCr(5, 2)", "10"],
    ["nPr(5, 2)", "20"],
    ["nCr(52, 5)", "2598960"],
    ["17 mod 5", "2"],
    ["mod(-1, 5)", "4"],
    ["log(1000)", "3"],
    ["log(8, 2)", "3"],
    ["ln(e)", "1"],
    ["32^(1/5)", "2"],
    ["cbrt(-27)", "-3"],
    ["sin 30", "0.5"],
    ["sin(180)", "0"],
    ["cos(90)", "0"],
    ["asin(0.5)", "30"],
    ["atan(1)", "45"],
    ["tan(45)", "1"],
    ["SQRT(16", "4"],
    ["abs(-4) + exp(0)", "5"],
    ["6.02e23", "6.02e23"],
    ["1/3000000", "3.33333333333e-7"],
  ])("%s = %s", (text, expected) => expect(answer(text)).toBe(expected));

  it("uses radians and the last answer", () => {
    expect(answer("sin(30)", "rad")).toBe("-0.988031624093");
    expect(answer("sin(π)", "rad")).toBe("0");
    expect(answer("Ans × 2", "deg", 21)).toBe("42");
  });

  it.each([
    ["5/0", /divide by 0/],
    ["tan(90)", /no value/],
    ["tan(270)", /no value/],
    ["√(-1)", /square root/],
    ["ln(0)", /above 0/],
    ["asin(2)", /−1 to 1/],
    ["2.5!", /whole number/],
    ["171!", /too large/],
    ["10^400", /too large/],
    ["(-8)^(1/3)", /odd root/],
    ["2 + 3)", /too many/],
    ["2 $ 3", /"\$"/],
    ["nCr(5)", /two numbers/],
    ["alert(1)", /isn't something/],
  ])("explains %s", (text, message) => expect(answer(text)).toMatch(message));

  it("marks half-typed sums as unfinished, not wrong", () => {
    for (const text of ["", "2 +", "sin(", "3 × ("])
      expect(evaluate(text)).toMatchObject({ ok: false, incomplete: true });
  });

  it("gives answers that can be typed back in", () => {
    for (const value of [1.5e-9, 6.02e23, -0.25, 123456.789])
      expect(answer(formatAnswer(value))).toBe(formatAnswer(value));
  });

  it("refuses endless input", () => {
    expect(evaluate("1+".repeat(300) + "1").ok).toBe(false);
    expect(evaluate("(".repeat(500)).ok).toBe(false);
  });
});

it("shows whole numbers in full and refuses a space inside a number", () => {
  expect(answer("1234567 * 7654321")).toBe("9449772114007");
  expect(answer("2^40")).toBe("1099511627776");
  expect(answer("1 000 + 5")).toMatch(/space inside a number/);
  expect(answer("2 + 3 pi")).toBe(answer("2+3pi"));
});
