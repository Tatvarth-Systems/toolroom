import { describe, expect, it } from "vitest";

import { wholeOf } from "../_kit/size-plan";
import { cutRepeats, planCombine, type CombineOptions } from "./logic";

const parts = [
  { width: 100, height: 200 },
  { width: 200, height: 100 },
].map(wholeOf);
const options: CombineOptions = {
  way: "down",
  match: "largest",
  align: "center",
  gap: 10,
  margin: 5,
};

describe("planCombine", () => {
  it("brings pictures to one width and stacks them", () => {
    const { size, tiles } = planCombine(parts, options);
    expect(size).toEqual({ width: 210, height: 520 });
    expect(tiles[0].to).toEqual({ x: 5, y: 5, width: 200, height: 400 });
    expect(tiles[1].to).toEqual({ x: 5, y: 415, width: 200, height: 100 });
  });

  it("brings pictures to one height side by side", () => {
    const { size, tiles } = planCombine(parts, {
      ...options,
      way: "across",
      match: "smallest",
      gap: 0,
      margin: 0,
    });
    expect(size).toEqual({ width: 250, height: 100 });
    expect(tiles[1].to.x).toBe(50);
  });

  it("leaves sizes alone and lines pictures up", () => {
    /** Gives the left edge of the narrow picture. */
    const left = (align: CombineOptions["align"]) =>
      planCombine(parts, { ...options, match: "none", margin: 0, align })
        .tiles[0].to.x;
    expect([left("start"), left("center"), left("end")]).toEqual([0, 50, 100]);
  });
});

describe("cutRepeats", () => {
  const shots = [600, 600, 600].map((height) => ({ width: 300, height }));

  it("cuts bars and repeats, and leaves the ends alone", () => {
    const cut = cutRepeats(shots, [
      { bottom: 50, top: 250 },
      { bottom: 50, top: 100 },
    ]);
    expect(cut.map(({ y, height }) => [y, height])).toEqual([
      [0, 550],
      [250, 300],
      [100, 500],
    ]);
  });

  it("keeps a picture whole when nothing was found or nothing would be left", () => {
    expect(cutRepeats(shots, [null, null])[1].height).toBe(600);
    const cut = cutRepeats(shots, [
      { bottom: 0, top: 400 },
      { bottom: 300, top: 10 },
    ]);
    expect(cut[1].height).toBe(600);
  });
});
