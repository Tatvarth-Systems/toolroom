import { expect, it } from "vitest";

import { dipFor, ENDS, litresAt, type Tank } from "./tank-shapes";

const BALL = Math.PI / 6;

it("half full and full are right for every end", () => {
  for (const { depth } of ENDS) {
    const tank: Tank = { shape: "lying", diameter: 2, length: 5, end: depth };
    const full = ((Math.PI / 4) * 4 * 5 + BALL * 8 * depth * 2) * 1000;
    expect(litresAt(tank, 2)).toBeCloseTo(full, 6);
    expect(litresAt(tank, 1)).toBeCloseTo(full / 2, 6);
    expect(litresAt(tank, 3)).toBeCloseTo(full, 6);
    expect(litresAt(tank, 0)).toBe(0);
    expect(litresAt(tank, 0.4) + litresAt(tank, 1.6)).toBeCloseTo(full, 6);
  }
});

it("matches the known fractions of a lying cylinder", () => {
  const tank: Tank = { shape: "lying", diameter: 1, length: 1, end: 0 };
  const full = litresAt(tank, 1);
  // Share of the volume at a share of the depth, as in printed tables of circular segments.
  for (const [depth, share] of [
    [0.1, 0.05204],
    [0.2, 0.14238],
    [0.25, 0.1955],
    [0.3, 0.25232],
    [0.4, 0.37353],
  ])
    expect(litresAt(tank, depth) / full).toBeCloseTo(share, 5);
});

it("dished ends hold 0.081 D³ each, as the drawn shape does", () => {
  // A crown of radius 1 and a knuckle of radius 0.06 on a tank 1 wide, cut into thin slices.
  const [crown, knuckle, center] = [1, 0.06, 0.44];
  const sunk = Math.sqrt((crown - knuckle) ** 2 - center ** 2);
  const [height, joint] = [crown - sunk, sunk / (crown - knuckle) - sunk];
  let drawn = 0;
  for (let step = 0; step < 20_000; step += 1) {
    const z = ((step + 0.5) * height) / 20_000;
    const radius =
      z < joint
        ? center + Math.sqrt(knuckle ** 2 - z ** 2)
        : Math.sqrt(crown ** 2 - (z + sunk) ** 2);
    drawn += (Math.PI * radius ** 2 * height) / 20_000;
  }
  expect(drawn).toBeCloseTo(0.081, 4);
  const tank: Tank = {
    shape: "lying",
    diameter: 2,
    length: 0,
    end: ENDS[1].depth,
  };
  expect(litresAt(tank, 2)).toBeCloseTo(2 * 0.081 * 8 * 1000, 6);
});

it("handles standing tanks and boxes, and finds the dip again", () => {
  expect(litresAt({ shape: "standing", diameter: 10 }, 2)).toBeCloseTo(
    50_000 * Math.PI,
    6,
  );
  expect(litresAt({ shape: "box", length: 2, width: 1 }, 0.5)).toBe(1000);
  const tank: Tank = { shape: "lying", diameter: 2.1, length: 5.8, end: 0.25 };
  expect(dipFor(tank, 2.1, litresAt(tank, 0.77))).toBeCloseTo(0.77, 9);
});

it("agrees with the examples of NBS Circular 416", () => {
  const inch = 0.0254;
  /** Finds US gallons for a flat-ended tank in inches. */
  const gallons = (diameter: number, length: number, depth: number) =>
    litresAt(
      {
        shape: "lying",
        diameter: diameter * inch,
        length: length * inch,
        end: 0,
      },
      depth * inch,
    ) / 3.785411784;
  expect(gallons(48, 120, 18)).toBeCloseTo(322, 0);
  expect(gallons(18, 45, 3)).toBeCloseTo(5.431, 2);
  expect(gallons(18, 45, 9)).toBeCloseTo(24.786, 1);
});
