import { describe, expect, it } from "vitest";

import { fromFeetInches, toFeetInches } from "./body-units";

describe("feet and inches", () => {
  it("converts both ways", () => {
    expect(toFeetInches(170)).toEqual({ feet: 5, inches: 6.9 });
    expect(fromFeetInches(5, 7)).toBeCloseTo(170.18, 8);
  });

  it("never gives 12 inches", () => {
    for (let cm = 100; cm <= 250; cm += 0.1)
      expect(toFeetInches(cm).inches).toBeLessThan(12);
    expect(toFeetInches(182.87)).toEqual({ feet: 6, inches: 0 });
  });
});
