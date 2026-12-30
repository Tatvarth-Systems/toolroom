import { describe, expect, it } from "vitest";

import {
  CONTAINERS,
  containersFor,
  fitInSpace,
  fitOnFloor,
  PALLETS,
  totalShipment,
} from "./logic";

const carton = { length: 60, width: 40, height: 35, weight: 15, count: 240 };

describe("totalShipment", () => {
  it("gives the example on the page", () => {
    const totals = totalShipment([carton]);
    expect(totals.cbm).toBeCloseTo(20.16, 10);
    expect(totals.cubicFeet).toBeCloseTo(711.9, 1);
    expect(totals.weight).toBe(3600);
    expect(totals.cbm / CONTAINERS[0].cbm).toBeCloseTo(0.61, 2);
  });

  it("charges heavy goods by weight and light goods by volume", () => {
    const tiles = totalShipment([{ ...carton, weight: 100 }]);
    expect(tiles.seaTons).toBe(24);
    const pillows = totalShipment([{ ...carton, weight: 2 }]);
    expect(pillows.seaTons).toBeCloseTo(20.16, 10);
    expect(pillows.airWeight).toBeCloseTo(3360, 6);
    expect(pillows.airByVolume).toBe(true);
  });

  it("matches the cubic inch formula", () => {
    const inch = 2.54;
    const box = {
      length: 24 * inch,
      width: 16 * inch,
      height: 14 * inch,
      weight: 0,
      count: 1,
    };
    expect(totalShipment([box]).cbm).toBeCloseTo((24 * 16 * 14) / 61_024, 5);
  });
});

describe("fitting", () => {
  it("turns boxes on the floor, in one block or two", () => {
    expect(fitOnFloor(120, 100, 60, 40)).toBe(5);
    expect(fitOnFloor(120, 80, 60, 40)).toBe(4);
    expect(fitOnFloor(120, 80, 40, 60)).toBe(4);
    expect(fitOnFloor(50, 50, 60, 40)).toBe(0);
  });

  it("stacks the example on pallets", () => {
    const counts = PALLETS.map(
      (pallet) => fitInSpace({ ...pallet, height: 150 }, carton, false).count,
    );
    expect(counts).toEqual([20, 16, 20]);
  });

  it("fits five 24 × 16 inch cartons in a layer on a US pallet", () => {
    const inches = { ...carton, length: 60.96, width: 40.64, height: 35.56 };
    const fit = fitInSpace({ ...PALLETS[0], height: 152.4 }, inches, false);
    expect(fit).toMatchObject({ count: 20, layers: 4 });
  });

  it("never puts more in than the space or the payload allows", () => {
    for (const container of CONTAINERS) {
      for (const tip of [false, true]) {
        const { count } = fitInSpace(container, carton, tip);
        expect(count * 0.084).toBeLessThan(container.cbm);
      }
    }
    const heavy = fitInSpace(CONTAINERS[0], { ...carton, weight: 250 }, false);
    expect(heavy).toMatchObject({ count: 100, byWeight: true });
  });

  it("tips cartons only when allowed", () => {
    const tall = { ...carton, length: 50, width: 50, height: 260 };
    expect(fitInSpace(CONTAINERS[0], tall, false).count).toBe(0);
    expect(fitInSpace(CONTAINERS[0], tall, true).count).toBeGreaterThan(0);
  });

  it("counts containers by space and by weight", () => {
    expect(containersFor(CONTAINERS[0], { cbm: 20, weight: 1000 })).toBe(1);
    expect(containersFor(CONTAINERS[0], { cbm: 30, weight: 1000 })).toBe(2);
    expect(containersFor(CONTAINERS[0], { cbm: 5, weight: 60_000 })).toBe(3);
  });
});
