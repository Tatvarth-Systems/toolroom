import { describe, expect, it } from "vitest";

import { planPages, planWatermark, type WatermarkSettings } from "./plan";

const A4 = { width: 595, height: 842 };

/** Counts half the size for each letter, so that results are easy to foresee. */
const measure = (text: string, { size }: { size: number }) =>
  text.length * size * 0.5;

const SETTINGS: WatermarkSettings = {
  motif: {
    kind: "text",
    text: "DRAFT",
    look: { font: "sans", color: "#888888" },
  },
  layout: "once",
  share: 0.5,
  angle: 0,
  opacity: 0.2,
  spot: [0.5, 0.5],
};

describe("planWatermark", () => {
  it("makes text as wide as asked and puts it in the middle", () => {
    const [mark] = planWatermark(A4, SETTINGS, measure);
    expect(mark).toMatchObject({
      kind: "text",
      size: 119,
      align: "middle",
      x: 297.5,
      turn: { angle: -0, x: 297.5, y: 421 },
    });
  });

  it("has more room along the diagonal", () => {
    const [mark] = planWatermark(A4, { ...SETTINGS, angle: 45 }, measure);
    expect(mark.kind === "text" && mark.size).toBeCloseTo(119 * Math.SQRT2);
  });

  it("keeps the shape of a picture", () => {
    const [mark] = planWatermark(
      A4,
      { ...SETTINGS, motif: { kind: "picture", picture: "a", ratio: 0.5 } },
      measure,
    );
    expect(mark).toMatchObject({ width: 297.5, height: 148.75, y: 346.625 });
  });

  it("gives nothing for empty text", () => {
    const motif = { ...SETTINGS.motif, text: " \n" } as never;
    expect(planWatermark(A4, { ...SETTINGS, motif }, () => 0)).toEqual([]);
  });

  it("covers the whole page with tiles, corners included, without going too far", () => {
    const marks = planWatermark(
      A4,
      { ...SETTINGS, layout: "tiles", share: 0.25, angle: 30 },
      measure,
    );
    expect(marks.length).toBeGreaterThan(10);
    for (const [x, y] of [
      [0, 0],
      [595, 0],
      [0, 842],
      [595, 842],
    ])
      expect(
        Math.min(
          ...marks.map(({ turn }) => Math.hypot(turn!.x - x, turn!.y - y)),
        ),
      ).toBeLessThan(200);
  });

  it("doesn't draw thousands of tiny marks", () => {
    const marks = planWatermark(
      A4,
      { ...SETTINGS, layout: "tiles", share: 0.02 },
      measure,
    );
    expect(marks.length).toBeLessThan(700);
  });
});

it("shares marks between pages of one size", () => {
  const plan = planPages(
    [A4, A4, { width: 842, height: 595 }],
    [0, 1, 2],
    SETTINGS,
    measure,
  );
  expect(plan.get(0)).toBe(plan.get(1));
  expect(plan.get(2)).not.toBe(plan.get(0));
});
