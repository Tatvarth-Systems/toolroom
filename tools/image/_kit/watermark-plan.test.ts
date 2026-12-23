import { describe, expect, it } from "vitest";

import { planWatermark, SPOTS } from "./watermark-plan";

const picture = { width: 1200, height: 800 };
const layout = { size: 25, angle: 0, space: 3 };

describe("planWatermark", () => {
  it("puts one mark into each place and inside the picture", () => {
    const seen = new Set<string>();
    for (const place of SPOTS)
      for (const angle of [0, -30, 90]) {
        const { mark, centers } = planWatermark(picture, 4, {
          ...layout,
          place,
          angle,
        });
        expect(centers).toHaveLength(1);
        const [{ x, y }] = centers;
        if (!angle) {
          seen.add(`${x} ${y}`);
          expect(x - mark.width / 2).toBeGreaterThanOrEqual(23.9);
          expect(x + mark.width / 2).toBeLessThanOrEqual(1176.1);
          expect(y - mark.height / 2).toBeGreaterThanOrEqual(23.9);
          expect(y + mark.height / 2).toBeLessThanOrEqual(776.1);
        }
      }
    expect(seen.size).toBe(9);
  });

  it("keeps the shape and shrinks a mark that would stick out", () => {
    const { mark } = planWatermark(picture, 0.2, {
      ...layout,
      size: 80,
      place: "middle",
    });
    expect(mark.width / mark.height).toBeCloseTo(0.2);
    expect(mark.height).toBeLessThanOrEqual(752.1);
  });

  it("leaves no large hole when it covers everything", () => {
    for (const angle of [0, -30, 45, 90]) {
      const { mark, centers } = planWatermark(picture, 5, {
        place: "all",
        size: 20,
        angle,
        space: 4,
      });
      for (const [x, y] of [
        [0, 0],
        [1200, 0],
        [600, 400],
        [0, 800],
        [1200, 800],
      ]) {
        const nearest = Math.min(
          ...centers.map((spot) => Math.hypot(spot.x - x, spot.y - y)),
        );
        expect(nearest).toBeLessThan(mark.width);
      }
      expect(centers.length).toBeLessThan(400);
    }
  });
});
