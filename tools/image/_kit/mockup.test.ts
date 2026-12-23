import { describe, expect, it } from "vitest";

import { planMockup } from "./mockup";

const desktop = { width: 1440, height: 900 };
const phone = { width: 1170, height: 2532 };

describe("planMockup", () => {
  it("keeps the screenshot at its size and inside of the device", () => {
    for (const picture of [desktop, phone, { width: 40, height: 30 }])
      for (const device of [
        "browser",
        "window",
        "phone",
        "tablet",
        "laptop",
        "none",
      ] as const)
        for (const ratio of [undefined, 1, 16 / 9, 9 / 16]) {
          const plan = planMockup(picture, { device, space: 8, ratio });
          expect(plan.screen).toMatchObject(picture);
          expect(plan.screen.x).toBeGreaterThanOrEqual(plan.device.x);
          expect(plan.screen.y).toBeGreaterThanOrEqual(plan.device.y);
          const { x, y, width, height } = plan.device;
          expect(x - plan.foot.out).toBeGreaterThanOrEqual(0);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(x + width + plan.foot.out).toBeLessThanOrEqual(
            plan.size.width,
          );
          expect(y + height + plan.foot.height).toBeLessThanOrEqual(
            plan.size.height,
          );
          if (ratio && picture.width > 100)
            expect(plan.size.width / plan.size.height).toBeCloseTo(ratio, 2);
        }
  });

  it("adds nothing around a bare screenshot without space", () => {
    const { size } = planMockup(desktop, { device: "none", space: 0 });
    expect(size).toEqual(desktop);
  });
});
