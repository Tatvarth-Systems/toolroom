import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { undrawable } from "../_documents/characters";
import { kind } from "./kind";
import {
  countMonths,
  financialYearOf,
  listReceipts,
  yearlyRent,
} from "./logic";

const { example } = kind;
const year = { ...example, ...financialYearOf("2026-12") };

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 17) });
});
afterEach(() => {
  vi.useRealTimers();
});

describe("months", () => {
  it("counts both ends and finds the financial year", () => {
    expect(countMonths("2026-04", "2027-03")).toBe(12);
    expect(countMonths("2026-04", "2026-04")).toBe(1);
    expect(countMonths("2026-04", "2026-03")).toBe(0);
    expect(financialYearOf("2027-02")).toEqual({
      from: "2026-04",
      to: "2027-03",
    });
  });

  it("numbers and dates each receipt, stopping at the end of short months", () => {
    const receipts = listReceipts({ ...year, payDay: "31" });
    expect(receipts).toHaveLength(12);
    expect(receipts[0]).toEqual({
      month: "2026-04",
      number: "RR/26-27/001",
      date: "2026-04-30",
    });
    expect(receipts[10].date).toBe("2027-02-28");
    expect(receipts[11].number).toBe("RR/26-27/012");
  });

  it("never makes more than a year, and dates nothing without a day", () => {
    expect(listReceipts({ ...example, to: "2030-01" })).toHaveLength(12);
    expect(listReceipts({ ...example, payDay: "" })[0].date).toBe("");
  });

  it("totals rent by financial year, not over the whole period", () => {
    expect(yearlyRent(year)).toBe(216_000);
    expect(yearlyRent({ ...example, from: "2026-03", to: "2026-04" })).toBe(
      18_000,
    );
  });
});

describe("rent receipt", () => {
  it("has an example with nothing to fix, drawable in the PDF font", () => {
    expect(kind.problems(example)).toEqual([]);
    expect(kind.pages!(example).flatMap(undrawable)).toEqual([]);
  });

  it("says who paid what, for which home and month", () => {
    const [first, second] = kind.pages!(example);
    expect(first.statement).toBe(
      "Received ₹18,000 (Rupees Eighteen Thousand Only) from Imran Shaikh as rent for September 2026 for Flat 304, Sai Residency, Baner, Pune 411045, paid by UPI.",
    );
    expect(second.statement).toContain("October 2026");
    expect(first.footer).toBe("Rent receipts September 2026 to November 2026");
    expect(first.seller.lines).toContain("PAN: AAAPD0000A");
  });

  it("puts the payment reference only on a single receipt", () => {
    const draft = { ...example, transaction: "UTR 123" };
    expect(kind.view(draft).statement).not.toContain("UTR");
    expect(kind.view({ ...draft, to: example.from }).statement).toContain(
      "paid by UPI (UTR 123).",
    );
  });

  it("asks for the PAN by the year's rent", () => {
    const noPan = { ...example, pan: "" };
    expect(kind.problems(noPan)[0]).toMatch(/If you claim HRA for the year/);
    expect(kind.problems({ ...year, pan: "" }).join()).toMatch(/must give it/);
    expect(kind.problems({ ...noPan, amount: "8000" })).toEqual([]);
    expect(kind.problems({ ...example, pan: "ABC" })[0]).toMatch(/Check/);
  });

  it("warns about months that aren't paid yet, and a missing stamp", () => {
    expect(kind.problems(year).join()).toMatch(/January 2027 has a date/);
    expect(kind.problems({ ...example, stamp: false })[0]).toMatch(/₹1/);
    expect(kind.problems({ ...example, stamp: false, amount: "5000" })).toEqual(
      [],
    );
  });

  it("starts blank, carries on to the next month and survives bad saved data", () => {
    const blank = kind.start(example, "2026-12-17");
    expect(blank).toMatchObject({ from: "2026-12", to: "2026-12", tenant: "" });
    expect(kind.view(blank).statement).toMatch(/^Received ₹0 as rent for/);
    expect(kind.next[0].build(example, "2026-12-17")).toMatchObject({
      from: "2026-12",
      to: "2026-12",
      number: "RR/26-27/004",
    });
    expect(
      kind.restore({ from: "junk", method: "Gold", tenant: 5 }, "2026-12-17"),
    ).toMatchObject({ from: "2026-12", method: "UPI", tenant: "" });
    expect(kind.restore(undefined, "2026-12-17")).toBeUndefined();
  });
});
