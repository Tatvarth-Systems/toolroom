import { describe, expect, it } from "vitest";

import { fitText, planCaption, writeDate } from "./caption-plan";

const source = { width: 1000, height: 1200 };

describe("planCaption", () => {
  it("adds a strip below and keeps the whole photo", () => {
    const plan = planCaption(source, { share: 0.2, place: "below" });
    expect(plan.size).toEqual({ width: 1000, height: 1500 });
    expect(plan.photo.height).toBe(1200);
    expect(plan.strip).toEqual({ x: 0, y: 1200, width: 1000, height: 300 });
  });

  it("covers the lower edge without growing", () => {
    const plan = planCaption(source, { share: 0.2, place: "over" });
    expect(plan.size).toEqual(source);
    expect(plan.photo.height).toBe(1200);
    expect(plan.strip.y).toBe(960);
  });

  it("reaches a fixed shape without stretching the photo", () => {
    for (const place of ["below", "over"] as const) {
      const { size, from, photo } = planCaption(source, {
        share: 0.18,
        place,
        ratio: 35 / 45,
      });
      expect(size.width / size.height).toBeCloseTo(35 / 45, 2);
      expect(from.width / from.height).toBeCloseTo(
        photo.width / photo.height,
        2,
      );
    }
  });
});

describe("fitText", () => {
  it("is held back by the height or by a long name", () => {
    const strip = { width: 1000, height: 200 };
    expect(fitText(strip, 1, 2)).toBeCloseTo(140.98, 1);
    expect(fitText(strip, 1, 20)).toBeCloseTo(46);
    expect(fitText(strip, 2, 2)).toBeLessThan(fitText(strip, 1, 2));
  });
});

describe("writeDate", () => {
  it("puts the day first", () => {
    expect(writeDate("2026-03-05", "dashes")).toBe("05-03-2026");
    expect(writeDate("2026-03-05", "slashes")).toBe("05/03/2026");
    expect(writeDate("2026-03-05", "words")).toBe("5 Mar 2026");
    expect(writeDate("", "words")).toBe("");
  });
});
