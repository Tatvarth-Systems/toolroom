import { describe, expect, it } from "vitest";

import { clampValue, sizeAt, type Fluid, type FluidFormat } from "./fluid";

const heading: Fluid = {
  minSize: 32,
  maxSize: 64,
  minScreen: 360,
  maxScreen: 1280,
};
const rem: FluidFormat = { unit: "rem", follows: "vw", root: 16 };

/** Works out a clamp() in rem and vw the way a browser does. */
const evaluate = (css: string, screen: number): number => {
  const [low, start, sign, share, high] = css
    .match(/clamp\((\S+)rem, (\S+)rem ([+-]) (\S+)vw, (\S+)rem\)/)!
    .slice(1);
  const middle =
    Number(start) * 16 +
    ((sign === "-" ? -1 : 1) * Number(share) * screen) / 100;
  return Math.min(Math.max(middle, Number(low) * 16), Number(high) * 16);
};

describe("sizeAt", () => {
  it("grows between the two widths and rests outside them", () => {
    expect([200, 360, 820, 1280, 3000].map((w) => sizeAt(heading, w))).toEqual([
      32, 32, 48, 64, 64,
    ]);
  });
});

describe("clampValue", () => {
  it("writes code that gives the same sizes in a browser", () => {
    for (const fluid of [
      heading,
      { ...heading, minSize: 64, maxSize: 32 },
      { minSize: 16, maxSize: 18, minScreen: 320, maxScreen: 1920 },
    ])
      for (const screen of [320, 360, 700, 1000, 1280, 1920])
        expect(evaluate(clampValue(fluid, rem), screen)).toBeCloseTo(
          sizeAt(fluid, screen),
          1,
        );
  });

  it("writes simple cases without noise", () => {
    expect(
      clampValue(
        { minSize: 16, maxSize: 32, minScreen: 400, maxScreen: 800 },
        { unit: "px", follows: "cqi", root: 16 },
      ),
    ).toBe("clamp(16px, 4cqi, 32px)");
    expect(clampValue({ ...heading, maxSize: 32 }, rem)).toBe("2rem");
  });

  it("keeps the unit of a zero inside clamp()", () => {
    expect(
      clampValue(
        { minSize: 0, maxSize: 40, minScreen: 400, maxScreen: 800 },
        rem,
      ),
    ).toBe("clamp(0rem, -2.5rem + 10vw, 2.5rem)");
  });

  it("follows another root size", () => {
    expect(clampValue({ ...heading, maxSize: 32 }, { ...rem, root: 10 })).toBe(
      "3.2rem",
    );
  });
});
