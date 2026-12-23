import { describe, expect, it } from "vitest";

import { planFrame, type Frame } from "./frame";

const frame: Frame = {
  width: 5,
  color: "#ffffff",
  bottom: 0,
  line: 0,
  lineColor: "#000000",
  round: 0,
};

describe("planFrame", () => {
  it("adds the same border on every side", () => {
    const plan = planFrame({ width: 2000, height: 1000 }, frame);
    expect(plan.size).toEqual({ width: 2100, height: 1100 });
    expect(plan.picture).toEqual({ x: 50, y: 50, width: 2000, height: 1000 });
  });

  it("puts the line between border and picture", () => {
    const plan = planFrame(
      { width: 1000, height: 1000 },
      { ...frame, line: 1, bottom: 20 },
    );
    expect(plan.size).toEqual({ width: 1120, height: 1320 });
    expect(plan.line).toEqual({ x: 50, y: 50, width: 1020, height: 1020 });
    expect(plan.picture.x).toBe(60);
  });

  it("reads the size of a canvas, which has getters instead of fields", () => {
    /** Stands in for a canvas. */
    class Canvas {
      get width() {
        return 200;
      }
      get height() {
        return 100;
      }
    }
    expect(planFrame(new Canvas(), frame).picture).toEqual({
      x: 5,
      y: 5,
      width: 200,
      height: 100,
    });
  });

  it("is at least one pixel wide, and nothing at zero", () => {
    expect(planFrame({ width: 10, height: 10 }, frame).size.width).toBe(12);
    expect(
      planFrame({ width: 10, height: 10 }, { ...frame, width: 0 }).size,
    ).toEqual({ width: 10, height: 10 });
  });
});
