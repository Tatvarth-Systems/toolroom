import { describe, expect, it } from "vitest";

import { planSheet } from "./sheet-plan";

const photo = { width: 35, height: 45 };

describe("planSheet", () => {
  it("turns the paper to fit more photos", () => {
    const plan = planSheet(photo, "4x6");
    expect(plan.paper).toEqual({ width: 152.4, height: 101.6 });
    expect(plan.places).toHaveLength(8);
    expect(planSheet({ width: 51, height: 51 }, "4x6").places).toHaveLength(2);
  });

  it("keeps photos on the paper and apart", () => {
    for (const paper of ["4x6", "5x7", "a4", "letter"] as const) {
      const { paper: size, places } = planSheet(photo, paper);
      for (const { x, y } of places) {
        expect(x).toBeGreaterThanOrEqual(3 - 1e-9);
        expect(y).toBeGreaterThanOrEqual(3 - 1e-9);
        expect(x + 35).toBeLessThanOrEqual(size.width - 3 + 1e-9);
        expect(y + 45).toBeLessThanOrEqual(size.height - 3 + 1e-9);
      }
      expect(places[1].x - places[0].x).toBeCloseTo(37);
    }
  });

  it("places fewer copies in the middle", () => {
    const { paper, places } = planSheet(photo, "a4", 2);
    expect(places).toHaveLength(2);
    expect(places[0].x + places[1].x + 35).toBeCloseTo(paper.width);
  });

  it("gives an empty sheet when a photo is too large", () => {
    expect(planSheet({ width: 500, height: 500 }, "a4").places).toEqual([]);
  });
});
