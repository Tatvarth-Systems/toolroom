import { describe, expect, it } from "vitest";

import { planJoin } from "./join-plan";

const photo = { width: 700, height: 900 };

describe("planJoin", () => {
  it("puts the signature below or beside the whole photo", () => {
    const below = planJoin(
      photo,
      { width: 600, height: 200 },
      { side: "below", share: 0.25 },
    );
    expect(below.size).toEqual({ width: 700, height: 1125 });
    expect(below.photo).toEqual({ x: 0, y: 0, ...photo });
    expect(below.sign.y).toBeGreaterThan(900);
    const beside = planJoin(
      photo,
      { width: 600, height: 200 },
      { side: "beside", share: 1 },
    );
    expect(beside.size).toEqual({ width: 1400, height: 900 });
    expect(beside.sign.x).toBeGreaterThan(700);
  });

  it("keeps the shape of any signature, and keeps it in its place", () => {
    for (const sign of [
      { width: 2000, height: 100 },
      { width: 50, height: 400 },
    ]) {
      const made = planJoin(photo, sign, { side: "below", share: 0.3 });
      expect(made.sign.width / made.sign.height).toBeCloseTo(
        sign.width / sign.height,
      );
      expect(made.sign.x).toBeGreaterThan(0);
      expect(made.sign.x + made.sign.width).toBeLessThan(700);
      expect(made.sign.y + made.sign.height).toBeLessThan(made.size.height);
    }
  });
});
