import { describe, expect, it } from "vitest";

import { barPerDegree, checkAir, checkHold, planTest } from "./logic";

const pipe = { diameter: 610, wall: 9.5 };

describe("temperature and pressure", () => {
  it("agree with table 1 of EIL's specification", () => {
    // B in millionths per °C, by gauge pressure in bar and temperature.
    for (const [bar, celsius, b] of [
      [100, 15, 133.15],
      [100, 20, 186.8],
      [100, 25, 234.76],
      [100, 30, 278.33],
      [150, 20, 193.82],
      [50, 25, 229.82],
    ])
      expect(
        Math.abs((barPerDegree(pipe, bar, celsius).b * 1e6) / b - 1),
      ).toBeLessThan(0.015);
  });

  it("explain a drop when the water cools", () => {
    const result = checkHold(pipe, {
      startBar: 120,
      endBar: 118.7,
      startCelsius: 26,
      endCelsius: 25.6,
      length: 20,
    });
    expect(result.explained).toBeLessThan(0);
    expect(result.explained + result.unexplained).toBeCloseTo(-1.3, 9);
    expect(result.isWithin).toBe(true);
  });

  it("explains a larger change as well as many small steps do", () => {
    for (const [startCelsius, endCelsius] of [
      [28, 25],
      [20, 22],
    ]) {
      let bar = 123;
      const step = (endCelsius - startCelsius) / 1000;
      for (let count = 0; count < 1000; count += 1)
        bar += barPerDegree(pipe, bar, startCelsius + count * step).rate * step;
      const result = checkHold(pipe, {
        startBar: 123,
        endBar: bar,
        startCelsius,
        endCelsius,
        length: 20,
      });
      expect(Math.abs(result.unexplained)).toBeLessThan(0.02);
    }
  });

  it("show a leak when nothing explains the drop", () => {
    const result = checkHold(pipe, {
      startBar: 120,
      endBar: 119,
      startCelsius: 25,
      endCelsius: 25,
      length: 20,
    });
    expect(result.unexplained).toBeCloseTo(-1, 9);
    expect(result.isWithin).toBe(false);
    // The same water drained on purpose gives the same drop.
    const air = checkAir(pipe, {
      length: 20,
      gauge: 119.5,
      celsius: 25,
      drop: 1,
      drained: result.litres,
      isWelded: false,
    });
    expect(air.ratio).toBeCloseTo(1, 9);
  });
});

describe("planning", () => {
  const plan = {
    design: 90,
    multiple: 1.25,
    strength: 450,
    length: 24,
    lowest: 210,
    highest: 265,
    gaugeAt: 232,
    celsius: 25,
  };

  it("puts the least pressure at the top", () => {
    const { least, gauge, bottom, isPossible } = planTest(pipe, plan);
    expect(least).toBe(112.5);
    // 10.2 m of water make 1 bar.
    expect(gauge - least).toBeCloseTo(33 / 10.2, 1);
    expect(bottom - least).toBeCloseTo(55 / 10.2, 1);
    expect(isPossible).toBe(true);
  });

  it("notices a hill that is too high", () =>
    expect(planTest(pipe, { ...plan, highest: 600 }).isPossible).toBe(false));
});
