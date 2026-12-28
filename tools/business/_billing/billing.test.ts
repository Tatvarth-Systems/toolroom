import { describe, expect, it } from "vitest";

import { undrawable } from "../_documents/characters";
import { config as estimate } from "../estimate-generator/config";
import { config as invoice } from "../invoice-generator/config";
import { findBillingProblems } from "./checks";
import {
  blankFor,
  exampleFor,
  nextBilling,
  parseBilling,
  stampBilling,
} from "./draft";
import { convertBilling } from "./kind";
import { BILLING_CURRENCIES, paperFor } from "./regions";
import { amountIn, computeBilling, decimalsOf, unitPrice } from "./totals";
import type { BillingDraft, BillingLine } from "./types";
import { billingView, defaultTitle } from "./view";

const TODAY = "2026-12-29";

/** Makes a priced line. */
const line = (rate: string, tax = "", more: Partial<BillingLine> = {}) => ({
  id: "1",
  description: "Work",
  details: "",
  quantity: "1",
  unit: "",
  rate,
  tax,
  tax2: "",
  ...more,
});

/** Makes a draft in pounds with 20% VAT. */
const draft = (patch: Partial<BillingDraft>): BillingDraft => ({
  ...blankFor("GBP"),
  ...patch,
});

describe("computeBilling", () => {
  it("gives the figures in the copy", () => {
    const us = computeBilling(exampleFor(invoice, "USD", TODAY));
    expect(us).toMatchObject({ subtotal: 597, total: 646.25 });
    expect(us.taxes[0].amount).toBe(49.25);
    expect(computeBilling(exampleFor(invoice, "GBP", TODAY)).total).toBe(716.4);
    expect(computeBilling(exampleFor(estimate, "USD", TODAY))).toMatchObject({
      subtotal: 860,
      total: 930.95,
      deposit: 232.74,
    });
  });

  it("adds tax up by rate and rounds it once", () => {
    const lines = Array.from({ length: 3 }, () => line("0.33", "20"));
    const totals = computeBilling(
      draft({ lines: [...lines, line("10", "5"), line("8", "0")] }),
    );
    // Rounded line by line, the first would be 0.21.
    expect(totals.taxes).toEqual([
      { name: "VAT", rate: 20, base: 0.99, amount: 0.2 },
      { name: "VAT", rate: 5, base: 10, amount: 0.5 },
    ]);
    expect(totals.total).toBe(19.69);
  });

  it("takes tax out of prices that include it", () => {
    const totals = computeBilling(
      draft({ pricesIncludeTax: true, lines: [line("120", "20")] }),
    );
    expect(totals.total).toBe(120);
    expect(totals.taxes[0]).toMatchObject({ base: 100, amount: 20 });
  });

  it("works out two taxes, in and out of the price", () => {
    const quebec = draft({
      taxName: "GST",
      taxName2: "QST",
      lines: [line("100", "5", { tax2: "9.975" })],
    });
    const added = computeBilling(quebec);
    expect(added.taxes.map(({ amount }) => amount)).toEqual([5, 9.98]);
    expect(added.total).toBe(114.98);
    const inside = computeBilling({
      ...quebec,
      pricesIncludeTax: true,
      lines: [line("114.98", "5", { tax2: "9.975" })],
    });
    expect(inside.total).toBe(114.98);
    const [gst, qst] = inside.taxes;
    expect(gst.base + gst.amount + qst.amount).toBeCloseTo(114.98, 10);
  });

  it("shares a discount over the tax rates without losing a cent", () => {
    const totals = computeBilling(
      draft({
        discount: "10",
        discountKind: "amount",
        lines: [line("33.33", "20"), line("33.33", "5"), line("33.34", "0")],
      }),
    );
    expect(totals.discount).toBe(10);
    expect(totals.taxes.map(({ base }) => base)).toEqual([30, 30]);
    expect(totals.total).toBe(97.5);
    const tooMuch = computeBilling(
      draft({ discount: "500", discountKind: "amount", lines: [line("5")] }),
    );
    expect(tooMuch.total).toBe(0);
  });

  it("charges nothing without tax or under reverse charge", () => {
    for (const taxMode of ["none", "reverse"] as const) {
      const totals = computeBilling(
        draft({ taxMode, lines: [line("100", "20")] }),
      );
      expect(totals).toMatchObject({ taxes: [], total: 100 });
    }
  });

  it("uses each currency's own decimals", () => {
    expect(decimalsOf("JPY")).toBe(0);
    expect(decimalsOf("KWD")).toBe(3);
    expect(amountIn(1200, "JPY")).toBe("1,200");
    expect(unitPrice(0.125, "USD")).toBe("0.125");
    const yen = computeBilling({
      ...draft({ lines: [line("333", "10")] }),
      currency: "JPY",
    });
    expect(yen.total).toBe(366);
  });
});

describe("billing documents", () => {
  it.each([...BILLING_CURRENCIES])(
    "have an example for %s that needs nothing and can be drawn",
    (currency) => {
      for (const config of [invoice, estimate]) {
        const example = exampleFor(config, currency, TODAY);
        expect(findBillingProblems(config, example)).toEqual([]);
        expect(undrawable(billingView(config, example))).toEqual([]);
      }
    },
  );

  it("follow the paper and the heading of the place", () => {
    expect(["USD", "CAD", "GBP", "INR"].map(paperFor)).toEqual([
      "letter",
      "letter",
      "a4",
      "a4",
    ]);
    const australian = exampleFor(invoice, "AUD", TODAY);
    expect(billingView(invoice, australian).title).toBe("Tax Invoice");
    expect(defaultTitle(invoice, { ...australian, taxMode: "none" })).toBe(
      "Invoice",
    );
    expect(
      billingView(invoice, { ...australian, title: "Rechnung" }).title,
    ).toBe("Rechnung");
    expect(defaultTitle(estimate, australian)).toBe("Estimate");
  });

  it("show what was paid and what is left", () => {
    const view = billingView(invoice, {
      ...exampleFor(invoice, "GBP", TODAY),
      paid: "100",
    });
    expect(view.totals.map(({ label, value }) => `${label} ${value}`)).toEqual([
      "Subtotal £597.00",
      "VAT 20% £119.40",
      "Total £716.40",
      "Paid −£100.00",
      "Balance due £616.40",
    ]);
  });

  it("say reverse charge, and ask for both tax numbers", () => {
    const reverse = {
      ...exampleFor(invoice, "EUR", TODAY),
      taxMode: "reverse" as const,
    };
    expect(billingView(invoice, reverse).notes[0].text).toMatch(
      /^Reverse charge/,
    );
    expect(findBillingProblems(invoice, reverse).join()).toMatch(
      /customer's tax number/,
    );
  });

  it("leave out room to sign unless there is a name or picture", () => {
    const example = exampleFor(invoice, "USD", TODAY);
    expect(billingView(invoice, example).signature.none).toBe(true);
    expect(
      billingView(invoice, { ...example, signatory: "Owner" }).signature.none,
    ).toBe(false);
  });

  it("never print the Indian details that other tools saved", () => {
    const example = exampleFor(invoice, "USD", TODAY);
    const view = billingView(invoice, {
      ...example,
      seller: { ...example.seller, gstin: "27AAAAA0000A1Z5", state: "27" },
    });
    expect(view.seller.lines.join()).not.toMatch(/GSTIN|Maharashtra/);
  });

  it("list what is missing", () => {
    const blank = stampBilling(invoice, blankFor("GBP"), TODAY);
    expect(findBillingProblems(invoice, blank)).toEqual(
      expect.arrayContaining([
        "Add the customer's name.",
        "Describe item 1.",
        "Add the price of item 1.",
      ]),
    );
    expect(
      findBillingProblems(invoice, {
        ...blank,
        taxMode: "none",
        title: "Tax invoice",
      }).join(),
    ).toMatch(/no tax is charged/);
  });

  it("start the next one with the same settings", () => {
    const next = nextBilling(
      invoice,
      { ...exampleFor(invoice, "GBP", TODAY), terms: "Pay soon" },
      "2027-01-05",
    );
    expect(next).toMatchObject({
      number: "INV-015",
      date: "2027-01-05",
      dueDate: "2027-02-04",
      terms: "Pay soon",
    });
    expect(next.buyer.name).toBe("");
    expect(next.lines).toHaveLength(1);
    expect(next.lines[0]).toMatchObject({ rate: "", tax: "20" });
  });

  it("turn an estimate into an invoice", () => {
    const from = exampleFor(estimate, "GBP", TODAY);
    const made = parseBilling(
      convertBilling(invoice, "").convert(from, "2027-01-10"),
      "USD",
    )!;
    expect(made).toMatchObject({
      number: "INV-001",
      reference: "EST-014",
      currency: "GBP",
      date: "2027-01-10",
    });
    expect(computeBilling(made).total).toBe(1032);
  });

  it("survive damaged saved data and fall back on the region", () => {
    expect(parseBilling(undefined, "USD")).toBeUndefined();
    const mended = parseBilling(
      { currency: "XXX", paper: "a0", taxMode: 4, lines: "no", accent: "red" },
      "CAD",
    );
    expect(mended).toMatchObject({
      currency: "CAD",
      paper: "letter",
      taxMode: "tax",
      taxName: "HST",
    });
    expect(mended?.lines).toHaveLength(1);
  });
});
