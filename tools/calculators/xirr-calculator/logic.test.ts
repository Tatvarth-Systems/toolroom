import { describe, expect, it } from "vitest";

import { parseDay } from "@/lib/dates";

import { findXirr, readFlows, type Flow } from "./logic";

const flow = (date: string, amount: number): Flow => ({
  day: parseDay(date)!,
  amount,
});
const rateOf = (flows: Flow[]) => {
  const answer = findXirr(flows);
  return "rate" in answer ? answer.rate : NaN;
};

describe("findXirr", () => {
  it("gives the figure in Microsoft's example for XIRR", () => {
    const flows = [
      flow("2008-01-01", 10_000),
      flow("2008-03-01", -2_750),
      flow("2008-10-30", -4_250),
      flow("2009-02-15", -3_250),
      flow("2009-04-01", -2_750),
    ];
    expect(rateOf(flows)).toBeCloseTo(0.373362535, 6);
  });

  it("finds a plain yearly return, a loss and a very high gain", () => {
    const after = (value: number) => [
      flow("2025-01-01", 100),
      flow("2026-01-01", -value),
    ];
    expect(rateOf(after(112))).toBeCloseTo(0.12);
    expect(rateOf(after(60))).toBeCloseTo(-0.4);
    expect(rateOf(after(5_000))).toBeCloseTo(49);
    expect(rateOf(after(100))).toBeCloseTo(0);
  });

  it("takes the answer closest to zero and says when there is another", () => {
    // 100 (1 + r)² − 230 (1 + r) + 132 = 0 at 10% and 20%.
    const turns = [
      flow("2025-01-01", 100),
      flow("2026-01-01", -230),
      flow("2027-01-01", 132),
    ];
    const answer = findXirr(turns);
    expect(answer).toMatchObject({ hasOther: true });
    expect(rateOf(turns)).toBeCloseTo(0.1);
    expect(
      findXirr([
        flow("2025-01-01", 100),
        flow("2025-06-01", -20),
        flow("2025-07-01", 50),
        flow("2026-01-01", -150),
      ]),
    ).toMatchObject({ hasOther: false });
  });

  it("finds two answers that lie close together", () => {
    // Worth nothing at 12% and 18%, and at 10% and 20%.
    for (const [back, last, near] of [
      [-2_300, 1_321.6, 0.12],
      [-2_300, 1_320, 0.1],
    ]) {
      const flows = [
        flow("2025-01-01", 1_000),
        flow("2026-01-01", back),
        flow("2027-01-01", last),
      ];
      expect(findXirr(flows)).toMatchObject({ hasOther: true });
      expect(rateOf(flows)).toBeCloseTo(near, 6);
    }
  });

  it("says what is missing", () => {
    expect(findXirr([flow("2025-01-01", 100)])).toHaveProperty("error");
    expect(
      findXirr([flow("2025-01-01", 100), flow("2025-01-01", -110)]),
    ).toHaveProperty("error");
  });
});

describe("readFlows", () => {
  it("reads the ways people paste dates and amounts", () => {
    const text = [
      "Date\tAmount",
      "05/04/2024\t10,000",
      "05/05/2024, 10000",
      "5 Jun 2024 ₹1,00,000.50",
      "2024-07-05 -5000",
      '"05/08/2024","2,500"',
      "",
      "not a line 5",
    ].join("\n");
    const { flows, problems } = readFlows(text);
    expect(flows).toEqual([
      flow("2024-04-05", 10_000),
      flow("2024-05-05", 10_000),
      flow("2024-06-05", 100_000.5),
      flow("2024-07-05", -5_000),
      flow("2024-08-05", 2_500),
    ]);
    expect(problems).toEqual([{ line: 8, text: "not a line 5" }]);
  });

  it("turns the signs of a spreadsheet around", () => {
    expect(readFlows("05/04/2024 -10000", true).flows[0].amount).toBe(10_000);
  });
});

describe("examples on the page", () => {
  it("gives 10.9% for the SIP and 14.5% for one payment", () => {
    const sip = Array.from({ length: 12 }, (_, month) =>
      flow(`2025-${String(month + 1).padStart(2, "0")}-01`, 10_000),
    );
    expect(rateOf([...sip, flow("2026-01-01", -127_000)])).toBeCloseTo(
      0.109,
      3,
    );
    expect(
      rateOf([flow("2023-01-01", 100_000), flow("2026-01-01", -150_000)]),
    ).toBeCloseTo(0.145, 3);
  });
});
