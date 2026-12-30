import { describe, expect, it } from "vitest";

import { checkInvoice } from "../_einvoice/checks";
import { readInvoice } from "../_einvoice/read";
import { writeUbl } from "../_einvoice/write-ubl";
import { BLANK, EXAMPLE, nextInvoice, restoreDraft } from "./draft";
import {
  buildInvoice,
  findProblems,
  type EInvoiceDraft,
  type Treatment,
} from "./logic";

/** Changes the example. */
const draft = (patch: Partial<EInvoiceDraft>): EInvoiceDraft => ({
  ...EXAMPLE,
  ...patch,
});

const VIENNA = {
  street: "Beispielgasse 1",
  zip: "1010",
  city: "Wien",
  country: "AT",
};

describe("buildInvoice", () => {
  it("matches the example in the text", () => {
    const { totals, taxes } = buildInvoice(EXAMPLE);
    expect(taxes.map(({ rate, base, amount }) => [rate, base, amount])).toEqual(
      [
        [19, 1360, 258.4],
        [7, 680, 47.6],
      ],
    );
    expect(totals).toMatchObject({ net: 2040, gross: 2346, due: 2346 });
  });

  it("splits a discount between the VAT rates", () => {
    const { adjustments, taxes, totals } = buildInvoice(
      draft({ discount: "7.5", paid: "100" }),
    );
    expect(adjustments.map(({ amount }) => amount)).toEqual([102, 51]);
    expect(taxes.map(({ amount }) => amount)).toEqual([239.02, 44.03]);
    expect(totals).toMatchObject({
      allowances: 153,
      net: 1887,
      gross: 2170.05,
      due: 2070.05,
    });
  });

  it("charges no VAT and gives the reason for every other treatment", () => {
    for (const [treatment, category] of [
      ["small", "E"],
      ["reverse", "AE"],
      ["eu", "K"],
      ["export", "G"],
    ] as [Treatment, string][]) {
      const { taxes, totals } = buildInvoice(draft({ treatment }));
      expect(taxes).toHaveLength(1);
      expect(taxes[0]).toMatchObject({ category, rate: 0, amount: 0 });
      expect(taxes[0].reason).not.toBe("");
      expect(totals.gross).toBe(2040);
    }
  });

  it("gives sellers without a VAT ID their tax number as identifier", () => {
    const { seller } = buildInvoice(
      draft({ vatId: "", steuernummer: "30/123/45678" }),
    );
    expect(seller).toMatchObject({ id: "30/123/45678", vatId: "" });
  });

  it("writes text with special characters and control codes safely", () => {
    const xml = writeUbl(
      buildInvoice(draft({ notes: 'A & B <GmbH> "x"\u0007' })),
    );
    const read = readInvoice(xml);
    expect(read.ok && read.invoice.notes).toEqual(['A & B <GmbH> "x"']);
  });

  it("writes a credit note with its own elements", () => {
    const xml = writeUbl(buildInvoice(draft({ type: "381", previous: "7" })));
    expect(xml).toContain("<CreditNote ");
    expect(xml).toContain("CreditedQuantity");
    expect(xml).not.toContain("cbc:DueDate");
    const read = readInvoice(xml);
    expect(read.ok && read.invoice.previous).toEqual(["7"]);
  });

  it("keeps sums that pass its own checks with awkward prices", () => {
    const lines = Array.from({ length: 9 }, (_, index) => ({
      ...EXAMPLE.lines[0],
      id: String(index),
      quantity: "1.37",
      price: "33.3333",
      rate: index % 2 ? "7" : "19",
    }));
    const checks = checkInvoice(
      buildInvoice(draft({ lines, discount: "3.3" })),
    );
    expect(checks.every(({ level }) => level === "good")).toBe(true);
  });
});

describe("findProblems", () => {
  it("accepts the example and lists what a blank form lacks", () => {
    expect(findProblems(EXAMPLE)).toEqual([]);
    expect(findProblems(BLANK).length).toBeGreaterThan(12);
  });

  it("asks for what each kind of sale needs", () => {
    /** Joins the problems of a changed example. */
    const problems = (patch: Partial<EInvoiceDraft>) =>
      findProblems(draft(patch)).join(" ");
    expect(problems({ treatment: "eu" })).toContain("customer's VAT ID");
    expect(problems({ treatment: "eu" })).toContain("another EU country");
    expect(
      problems({
        treatment: "eu",
        buyerAddress: VIENNA,
        buyerVatId: "ATU12345675",
      }),
    ).toBe("");
    expect(problems({ type: "381" })).toContain("number of the invoice");
    expect(problems({ iban: "DE00 3704" })).toContain("Check your IBAN");
    expect(problems({ vatId: "DE123456789" })).toContain("your VAT ID");
    expect(problems({ dueDate: "", terms: "" })).toContain("payment is due");
    expect(problems({ paid: "9999" })).toContain("already paid");
    expect(problems({ buyerReference: " " })).toContain("Leitweg-ID");
  });
});

describe("drafts", () => {
  it("starts the next invoice with your details and an empty customer", () => {
    const next = nextInvoice(EXAMPLE, "2027-01-10");
    expect(next).toMatchObject({
      number: "RE-015",
      date: "2027-01-10",
      dueDate: "2027-01-24",
      buyerName: "",
      iban: EXAMPLE.iban,
      sellerAddress: EXAMPLE.sellerAddress,
    });
  });

  it("repairs saved data", () => {
    expect(restoreDraft(null, "2027-01-10")).toBeUndefined();
    expect(
      restoreDraft(
        { seller: { name: "Ich" }, treatment: "x", lines: 5 },
        "2027-01-10",
      ),
    ).toMatchObject({ treatment: "vat", date: "2027-01-10", type: "380" });
    expect(restoreDraft(EXAMPLE, "2027-01-10")).toEqual(EXAMPLE);
  });
});
