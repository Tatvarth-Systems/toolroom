import { describe, expect, it } from "vitest";

import { findBalances, settleUp, type Expense } from "./logic";

const TRIP: Expense[] = [
  { payer: 0, amount: 6000, sharedBy: [0, 1, 2, 3] },
  { payer: 1, amount: 2400, sharedBy: [0, 1, 2, 3] },
  { payer: 2, amount: 900, sharedBy: [0, 1, 2] },
];

describe("group expenses", () => {
  it("matches the trip in the article", () => {
    const balances = findBalances(4, TRIP);
    expect(balances.map(({ net }) => net)).toEqual([3600, 0, -1500, -2100]);
    expect(settleUp(balances)).toEqual([
      { from: 3, to: 0, amount: 2100 },
      { from: 2, to: 0, amount: 1500 },
    ]);
  });

  it("pairs matching amounts first", () => {
    const balances = [50, -30, 30, -50].map((net) => ({
      paid: 0,
      share: 0,
      net,
    }));
    expect(settleUp(balances)).toEqual([
      { from: 1, to: 2, amount: 30 },
      { from: 3, to: 0, amount: 50 },
    ]);
  });

  it("lets someone pay for others and records money paid back", () => {
    const balances = findBalances(2, [
      { payer: 0, amount: 500, sharedBy: [1] },
      { payer: 1, amount: 200, sharedBy: [0] },
    ]);
    expect(settleUp(balances)).toEqual([{ from: 1, to: 0, amount: 300 }]);
  });

  it("always leaves everyone even, in fewer payments than people", () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const people = 2 + (seed % 9);
      const expenses = Array.from({ length: 12 }, (_, index) => ({
        payer: (seed * 7 + index * 3) % people,
        amount: ((seed * 7919 + index * 104729) % 99999) / 100 + 0.01,
        sharedBy: Array.from(
          { length: 1 + ((seed + index) % people) },
          (_, person) => person,
        ),
      }));
      const balances = findBalances(people, expenses);
      const payments = settleUp(balances);
      const nets = balances.map(({ net }) => Math.round(net * 100));
      for (const { from, to, amount } of payments) {
        nets[from] += Math.round(amount * 100);
        nets[to] -= Math.round(amount * 100);
      }
      expect(nets.every((net) => net === 0)).toBe(true);
      expect(payments.length).toBeLessThan(people);
    }
  });
});
