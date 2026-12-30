import { describe, expect, it } from "vitest";

import { buoyancy, truckLoad, weighPipe } from "./logic";

const pipe = {
  diameter: 610,
  wall: 9.5,
  coating: 3,
  coatingDensity: 950,
  concrete: 0,
  concreteDensity: 3040,
};

describe("weight", () => {
  it("adds up the layers", () => {
    const { steel, plastic, stone, outside } = weighPipe(pipe);
    expect(steel).toBeCloseTo(140.69, 1);
    expect(plastic).toBeCloseTo(
      (Math.PI / 4) * (0.616 ** 2 - 0.61 ** 2) * 950,
      6,
    );
    expect(stone).toBe(0);
    expect(outside).toBe(616);
  });
});

describe("under water", () => {
  it("an empty large pipe floats until it has concrete", () => {
    const empty = buoyancy(pipe, 1000, 0, 1.1);
    expect(empty.net).toBeLessThan(0);
    const heavy = buoyancy({ ...pipe, concrete: empty.needed! }, 1000, 0, 1.1);
    expect(heavy.ratio).toBeCloseTo(1.1, 6);
    expect(heavy.needed).toBeCloseTo(empty.needed!, 6);
  });

  it("knows when concrete can't help or isn't needed", () => {
    expect(
      buoyancy({ ...pipe, concreteDensity: 1000 }, 1025, 0, 1.1).needed,
    ).toBeUndefined();
    expect(buoyancy({ ...pipe, wall: 60 }, 1000, 0, 1.1).needed).toBe(0);
  });
});

describe("trucks", () => {
  it("fill up by space or by weight", () => {
    // Three across, then two in the gaps, then three: heights 0.6, 1.12 and 1.64 m.
    expect(
      truckLoad(
        { outside: 600, pieceTonnes: 1 },
        { payload: 100, width: 2, height: 1.7 },
      ),
    ).toEqual({ byWeight: 100, bySpace: 8, pipes: 8 });
    expect(
      truckLoad(
        { outside: 600, pieceTonnes: 5 },
        { payload: 25, width: 2, height: 1.7 },
      ).pipes,
    ).toBe(5);
    // Half a pipe of spare width lets every row be full.
    expect(
      truckLoad(
        { outside: 600, pieceTonnes: 1 },
        { payload: 100, width: 2.1, height: 1.7 },
      ).bySpace,
    ).toBe(9);
    expect(
      truckLoad(
        { outside: 3000, pieceTonnes: 1 },
        { payload: 100, width: 2, height: 2 },
      ).pipes,
    ).toBe(0);
  });
});
