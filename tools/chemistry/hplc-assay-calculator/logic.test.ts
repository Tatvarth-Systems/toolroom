import { describe, expect, it } from "vitest";

import { spreadOf } from "../_kit/statistics";
import { contentOf, onDriedBasis, standardStrength } from "./logic";

// Worked examples of the Indian Pharmacopoeia Commission, guidance document IPC/GD/10 version 1.1,
// section 8 (8 July 2022).
const STANDARD = [2953606, 2921057, 2920293, 2936718, 2928947];
const ethionamide = standardStrength(
  { amount: 50.55, flask: 100, taken: 5, into: 50 },
  99.5,
);

describe("HPLC assay", () => {
  it("matches the example for a raw material", () => {
    const standard = spreadOf(STANDARD)!;
    expect(standard.mean).toBeCloseTo(2932124, 0);
    expect(standard.relative).toBeCloseTo(0.47, 2);
    const asIs =
      100 *
      contentOf((2929104 + 2929463) / 2, standard.mean, ethionamide, {
        amount: 50.75,
        flask: 100,
        taken: 5,
        into: 50,
      });
    expect(asIs).toBeCloseTo(99.01, 2);
    expect(onDriedBasis(asIs, 0.12)).toBeCloseTo(99.13, 2);
  });

  it("matches the example for tablets", () => {
    const perMg = contentOf(2899299, 2932124, ethionamide, {
      amount: 58.75,
      flask: 100,
      taken: 5,
      into: 50,
    });
    expect(perMg * 295).toBeCloseTo(249.73, 1);
    expect((perMg * 295 * 100) / 250).toBeCloseTo(99.89, 1);
  });

  it("matches the example for a suspension", () => {
    // 2.06590 g of a suspension with 1.03295 g/mL is 2 mL.
    const sample = { amount: 2.0659 / 1.03295, flask: 50, taken: 5, into: 50 };
    const trimethoprim = contentOf(
      718089,
      737944,
      standardStrength({ amount: 32.48, flask: 100, taken: 5, into: 50 }, 99.7),
      sample,
    );
    expect(trimethoprim).toBeCloseTo(7.88, 2);
    expect((trimethoprim * 5 * 100) / 40).toBeCloseTo(98.5, 1);
    const sulphamethoxazole = contentOf(
      10147157,
      10196057,
      standardStrength({ amount: 80.26, flask: 50, taken: 5, into: 50 }, 99.6),
      sample,
    );
    expect(sulphamethoxazole).toBeCloseTo(39.78, 2);
  });

  it("corrects a standard for its water and needs no second dilution", () => {
    expect(standardStrength({ amount: 50, flask: 100 }, 99, 2)).toBeCloseTo(
      0.5 * 0.99 * 0.98,
    );
  });
});
