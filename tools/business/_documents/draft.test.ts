import { describe, expect, it } from "vitest";

import {
  BLANK_DRAFT,
  financialYear,
  firstNumber,
  MAX_LINES,
  newLine,
  nextNumber,
  parseDraft,
  startNext,
} from "./draft";

describe("numbering", () => {
  it.each([
    ["2026-12-17", "26-27"],
    ["2027-03-31", "26-27"],
    ["2027-04-01", "27-28"],
    ["2099-06-01", "99-00"],
  ])("puts %s in financial year %s", (date, year) => {
    expect(financialYear(date)).toBe(year);
  });

  it("starts at 001 and fits GST's 16 characters", () => {
    expect(firstNumber("INV", "2026-12-17")).toBe("INV/26-27/001");
  });

  it.each([
    ["INV/26-27/009", "INV/26-27/010"],
    ["INV-999", "INV-1000"],
    ["7", "8"],
    ["ABC", "ABC"],
    ["", ""],
  ])("follows %j with %j", (number, next) => {
    expect(nextNumber(number)).toBe(next);
  });
});

describe("startNext", () => {
  it("keeps the seller and clears the customer", () => {
    const next = startNext(
      {
        ...BLANK_DRAFT,
        number: "A1",
        seller: { ...BLANK_DRAFT.seller, name: "Me" },
        buyer: { ...BLANK_DRAFT.buyer, name: "You" },
        received: "5",
      },
      "2026-12-17",
    );
    expect(next).toMatchObject({
      number: "A2",
      date: "2026-12-17",
      received: "",
    });
    expect(next.seller.name).toBe("Me");
    expect(next.buyer.name).toBe("");
  });
});

describe("newLine", () => {
  it("never repeats an id and keeps the last rate", () => {
    const lines = [
      { ...BLANK_DRAFT.lines[0], id: "4", gstRate: "5" },
      { ...BLANK_DRAFT.lines[0], id: "2", gstRate: "40" },
    ];
    expect(newLine(lines)).toMatchObject({ id: "5", gstRate: "40" });
  });
});

describe("parseDraft", () => {
  it("returns a saved draft unchanged", () => {
    const draft = {
      ...BLANK_DRAFT,
      number: "INV-1",
      logo: "data:image/png;base64,AAAA",
    };
    expect(parseDraft(JSON.parse(JSON.stringify(draft)))).toEqual(draft);
  });

  it.each([null, undefined, 5, "x"])("ignores %j", (saved) => {
    expect(parseDraft(saved)).toBeUndefined();
  });

  it("repairs damaged data", () => {
    const draft = parseDraft({
      mode: "hack",
      accent: "url(//x)",
      logo: "https://example.com/x.png",
      seller: { name: 5, address: "Pune" },
      lines: Array.from({ length: MAX_LINES + 50 }, () => ({ rate: 7 })),
      extra: true,
    });
    expect(draft).toMatchObject({
      mode: "gst",
      accent: BLANK_DRAFT.accent,
      logo: "",
    });
    expect(draft?.seller).toEqual({ ...BLANK_DRAFT.seller, address: "Pune" });
    expect(draft?.lines).toHaveLength(MAX_LINES);
    expect(draft?.lines[0].rate).toBe("");
    expect(draft).not.toHaveProperty("extra");
  });
});
