import { describe, expect, it } from "vitest";

import {
  declineAt,
  fitBest,
  fitCurve,
  forecast,
  pickPoints,
  produced,
  rateAt,
  readDay,
  readHistory,
  yearsTo,
} from "./logic";

// Worked example 3 of RFour Energy's guide to Arps decline curves.
describe("the published well", () => {
  const curve = { initial: 1000, decline: 0.2, b: 0.5 };

  it("has the printed figures after three years", () => {
    expect(rateAt(curve, 3)).toBeCloseTo(591.7, 1);
    expect(declineAt(curve, 3)).toBeCloseTo(0.154, 3);
    expect(produced(curve, 3) / 1e6).toBeCloseTo(0.843, 3);
  });

  it("has the printed forecast to 50 barrels a day", () => {
    const { remaining, end, isCut } = forecast(curve, 3, 50);
    expect(remaining / 1e6).toBeCloseTo(1.993, 3);
    expect(end).toBeCloseTo(34.7, 1);
    expect(isCut).toBe(false);
    expect(yearsTo({ ...curve, b: 1 }, 50)).toBeCloseTo(95, 6);
    expect(forecast({ ...curve, b: 1 }, 3, 50).isCut).toBe(true);
  });
});

it("the volumes match a sum over small steps for every kind of curve", () => {
  for (const b of [0, 0.3, 0.7, 1]) {
    const curve = { initial: 800, decline: 0.4, b };
    let sum = 0;
    for (let step = 0; step < 10_000; step += 1)
      sum += rateAt(curve, (step + 0.5) / 1000) * 0.36525;
    expect(produced(curve, 10) / sum).toBeCloseTo(1, 6);
  }
});

describe("fitting", () => {
  /** Makes monthly points of a curve. */
  const pointsOf = (curve: Parameters<typeof rateAt>[0]) =>
    Array.from({ length: 36 }, (_, month) => ({
      years: month / 12,
      rate: rateAt(curve, month / 12),
    }));

  it("finds the curve that made the points", () => {
    const flat = fitCurve(pointsOf({ initial: 500, decline: 0.3, b: 0 }), 0);
    expect(flat.initial).toBeCloseTo(500, 3);
    expect(flat.decline).toBeCloseTo(0.3, 5);
    expect(flat.r2).toBeCloseTo(1, 8);
    const best = fitBest(pointsOf({ initial: 500, decline: 0.9, b: 0.62 }));
    expect(best.b).toBeCloseTo(0.62, 6);
    expect(best.decline).toBeCloseTo(0.9, 4);
  });
});

describe("reading a history", () => {
  it("reads days and months", () => {
    expect(readDay("Jan-26")).toBe(Date.UTC(2026, 0, 1));
    expect(readDay("03/2025")).toBe(Date.UTC(2025, 2, 1));
    expect(readDay("15/04/2025")).toBe(Date.UTC(2025, 3, 15));
    expect(readDay("120")).toBeUndefined();
  });

  it("reads dates with rates, below a heading", () => {
    const { rows, start, skipped } = readHistory(
      "Month\tOil\nJan-25\t100\nFeb-25\t90\nMar-25\t0",
      false,
    );
    expect(start).toBe(Date.UTC(2025, 0, 1));
    expect(skipped).toBe(1);
    expect(rows.map(({ day, days }) => [day, days])).toEqual([
      [0, 31],
      [31, 28],
      [59, 31],
    ]);
    expect(pickPoints(rows, false).points).toHaveLength(2);
  });

  it("finds the well behind exact monthly totals", () => {
    const curve = { initial: 100, decline: 0.3, b: 0 };
    const text = Array.from({ length: 36 }, (_, month) => {
      const [from, to] = [month, month + 1].map(
        (one) => (Date.UTC(2023, one, 1) - Date.UTC(2023, 0, 1)) / 86_400_000,
      );
      const total =
        produced(curve, to / 365.25) - produced(curve, from / 365.25);
      return `1/${(month % 12) + 1}/${2023 + Math.floor(month / 12)}\t${total}`;
    }).join("\n");
    const { points, startDay } = pickPoints(
      readHistory(text, true).rows,
      false,
    );
    const fit = fitCurve(points, 0);
    expect(startDay).toBe(15.5);
    expect(rateAt(fit, -startDay / 365.25)).toBeCloseTo(100, 1);
    expect(fit.decline).toBeCloseTo(0.3, 3);
  });

  it("turns monthly totals into rates and takes bare figures as months", () => {
    expect(
      readHistory("Jan-25\t3100\nFeb-25\t2800\nMar-25\t3100", true).rows[1]
        .rate,
    ).toBe(100);
    const plain = readHistory("100\n120\n90\n80", false);
    expect(plain.start).toBeUndefined();
    expect(plain.rows[1].day).toBeCloseTo(30.4375, 6);
    expect(pickPoints(plain.rows, true)).toMatchObject({
      points: [{ rate: 120 }, { rate: 90 }, { rate: 80 }],
    });
    expect(readHistory("5\n4", false).problem).toBeTruthy();
    expect(readHistory("1/1/25,5\n1/1/25,4\n1/2/25,3", false).problem).toMatch(
      /twice/,
    );
  });
});
