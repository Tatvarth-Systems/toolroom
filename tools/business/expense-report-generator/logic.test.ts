import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { undrawable } from "../_documents/characters";
import { kind } from "./kind";
import { findRepeats, readClaim } from "./logic";

const { example } = kind;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 17) });
});
afterEach(() => {
  vi.useRealTimers();
});

describe("readClaim", () => {
  it("works out the example the page describes", () => {
    const claim = readClaim(example);
    expect(claim).toMatchObject({ total: 7994, advance: 5000, balance: 2994 });
    expect(claim.categories[0]).toEqual({
      category: "Own vehicle",
      count: 2,
      amount: 4500,
    });
  });

  it("goes below zero when the advance was bigger", () => {
    const draft = { ...example, advance: "10000" };
    expect(readClaim(draft).balance).toBe(-2006);
    const view = kind.view(draft);
    expect(view.totals.at(-1)).toEqual({
      label: "To be returned",
      value: "₹2,006.00",
      strong: true,
    });
    expect(view.words).toBe("Rupees Two Thousand Six Only");
    expect(view.payment).toEqual([]);
  });

  it("counts own-vehicle trips by distance even if an amount was typed", () => {
    const rows = [{ ...example.rows[0], amount: "999" }];
    expect(readClaim({ ...example, rows }).total).toBe(2120);
    expect(readClaim({ ...example, rows, kmRate: "" }).total).toBe(0);
  });
});

describe("findRepeats", () => {
  it("finds a bill entered twice, but not two different cab rides", () => {
    const { rows } = example;
    expect(findRepeats(example)).toEqual([]);
    expect(findRepeats({ ...example, rows: [...rows, rows[1]] })).toEqual([5]);
    const cab = { ...rows[2], bill: "", details: "Cab to client" };
    const back = { ...cab, details: "Cab back" };
    expect(findRepeats({ ...example, rows: [cab, back] })).toEqual([]);
    expect(findRepeats({ ...example, rows: [cab, cab] })).toEqual([1]);
  });
});

describe("expense claim", () => {
  it("has an example with nothing to fix, drawable in the PDF font", () => {
    expect(kind.problems(example)).toEqual([]);
    expect(undrawable(kind.view(example))).toEqual([]);
  });

  it("moves every date of the example together", () => {
    const moved = kind.dateExample("2027-03-01");
    expect(moved).toMatchObject({ from: "2027-02-26", to: "2027-02-27" });
    expect(moved.rows[0].date).toBe("2027-02-26");
  });

  it("notices missing bills, dates outside the trip and a missing km rate", () => {
    const rows = example.rows.map((row) => ({ ...row, bill: "" }));
    expect(kind.problems({ ...example, rows })).toEqual([
      expect.stringMatching(/^3 expenses have no bill number/),
    ]);
    const late = [{ ...example.rows[1], date: "2026-12-16" }];
    expect(kind.problems({ ...example, rows: late })[0]).toMatch(/outside/);
    expect(kind.problems({ ...example, kmRate: "" })[0]).toMatch(/per km/);
  });

  it("survives bad saved data", () => {
    const restored = kind.restore(
      { rows: [{ category: "Yacht", amount: 5 }], employee: null },
      "2026-12-17",
    );
    expect(restored?.rows[0]).toMatchObject({ category: "Other", amount: "" });
    expect(kind.restore({ rows: [] }, "2026-12-17")?.rows).toHaveLength(1);
  });
});
