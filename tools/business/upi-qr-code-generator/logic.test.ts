import { describe, expect, it } from "vitest";

import { qrGrid, qrPath } from "@/lib/qr";

import { readUpiForm } from "./logic";

const FORM = { id: "shop@ybl", name: "Asha Stores", amount: "", note: "" };

describe("readUpiForm", () => {
  it("leaves the amount open when it is blank", () => {
    expect(readUpiForm(FORM).link).toBe(
      "upi://pay?pa=shop@ybl&pn=Asha%20Stores&cu=INR",
    );
  });

  it("fixes the amount when given, commas and all", () => {
    expect(readUpiForm({ ...FORM, amount: "1,250" }).link).toContain(
      "am=1250.00",
    );
  });

  it("waits for a usable ID and a name", () => {
    expect(readUpiForm({ ...FORM, name: " " }).link).toBeUndefined();
    const bad = readUpiForm({ ...FORM, id: "shop" });
    expect(bad.link).toBeUndefined();
    expect(bad.errors.id).toBeTruthy();
  });

  it.each(["0", "0.001", "-5", "abc"])("refuses %s as an amount", (amount) => {
    const result = readUpiForm({ ...FORM, amount });
    expect(result.link).toBeUndefined();
    expect(result.errors.amount).toBeTruthy();
  });
});

describe("qrGrid", () => {
  it("is square, with a blank margin of four", () => {
    const grid = qrGrid("upi://pay?pa=shop@ybl");
    expect(grid.every((row) => row.length === grid.length)).toBe(true);
    expect(grid.slice(0, 4).flat().some(Boolean)).toBe(false);
    expect(grid[4][4]).toBe(true);
    expect(qrPath(grid)).toMatch(/^M4 4h7v1h-7z/);
  });
});
