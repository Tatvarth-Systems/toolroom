import { describe, expect, it } from "vitest";

import { undrawable } from "../_documents/characters";
import { kind } from "./kind";
import { daysInMonth, readSlip, shiftMonth } from "./logic";

const TODAY = "2026-12-17";
const { example } = kind;

describe("readSlip", () => {
  it("cuts monthly pay to the days paid, but not overtime", () => {
    expect(readSlip(example)).toMatchObject({
      earned: [14000, 2800, 5600, 1200],
      gross: 23600,
      totalDeductions: 3016,
      net: 20584,
    });
  });

  it("pays the full month when no days are typed", () => {
    const full = { ...example, monthDays: "", paidDays: "" };
    expect(readSlip(full)).toMatchObject({ monthDays: 30, gross: 25200 });
  });

  it("handles no paid days, too many days and odd input", () => {
    expect(readSlip({ ...example, paidDays: "0" }).gross).toBe(1200);
    expect(readSlip({ ...example, paidDays: "40" }).gross).toBe(25200);
    expect(readSlip({ ...example, monthDays: "0" }).monthDays).toBe(30);
    expect(readSlip({ ...example, earnings: [], deductions: [] }).net).toBe(0);
  });
});

describe("months", () => {
  it("knows how long they are and moves between years", () => {
    expect(daysInMonth("2028-02")).toBe(29);
    expect(daysInMonth("2026-12")).toBe(31);
    expect(daysInMonth("")).toBe(30);
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });
});

describe("salary slip", () => {
  it("has an example with nothing to fix, drawable in the PDF font", () => {
    expect(kind.problems(example)).toEqual([]);
    expect(undrawable(kind.view(example))).toEqual([]);
  });

  it("puts earnings and deductions side by side and leaves out blank rows", () => {
    const { items, words, facts } = kind.view(example);
    expect(items.rows).toHaveLength(4);
    expect(items.rows[0]).toEqual({
      earning: "Basic pay",
      rate: "15,000.00",
      earned: "14,000.00",
      deduction: "Provident fund (PF)",
      deducted: "2,016.00",
    });
    expect(words).toBe("Rupees Twenty Thousand Five Hundred Eighty Four Only");
    expect(facts).toContainEqual({ label: "Days paid", value: "28 of 30" });
    expect(kind.view(kind.start(example, TODAY)).items.rows[0].earning).toBe(
      "",
    );
  });

  it("warns when deductions pass half the pay", () => {
    const deductions = [{ id: "1", label: "Loan", amount: "12000" }];
    expect(kind.problems({ ...example, deductions })[0]).toMatch(/50%/);
    deductions[0].amount = "30000";
    expect(kind.problems({ ...example, deductions })[0]).toMatch(/more than/);
  });

  it("moves to the next employee or month without carrying the wrong things", () => {
    const [employee, month] = kind.next.map(({ build }) =>
      build(example, TODAY),
    );
    expect(employee.employee.account).toBe("");
    expect(employee.earnings.every((row) => row.amount === "")).toBe(true);
    expect(employee).toMatchObject({ month: "2026-11", monthDays: "30" });
    expect(month).toMatchObject({ month: "2026-12", paidDays: "" });
    expect(month.earnings.map((row) => row.amount)).toEqual([
      "15000",
      "3000",
      "6000",
      "",
    ]);
  });

  it("repairs damaged saved data", () => {
    const draft = kind.restore({ month: "June", earnings: "no" }, TODAY);
    expect(draft?.month).toBe("2026-11");
    expect(draft?.earnings.length).toBeGreaterThan(0);
    expect(kind.restore({ deductions: [] }, TODAY)?.deductions).toEqual([]);
  });
});
