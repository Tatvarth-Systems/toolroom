import type { BillingDraft } from "../_billing/types";
import type { Conversion } from "../_documents/kind";
import { blankCustoms } from "./draft";

/** Carries the goods and names of an invoice over to a commercial invoice for customs. */
export const invoiceToCustoms: Conversion<BillingDraft> = {
  slug: "commercial-invoice-generator",
  label: "Make a customs invoice",
  convert: (draft, today) => {
    const blank = blankCustoms(draft.currency);
    return {
      ...blank,
      paper: draft.paper,
      seller: draft.seller,
      logo: draft.logo,
      signature: draft.signature,
      signatory: draft.signatory,
      accent: draft.accent,
      taxNumber: draft.taxNumber,
      consignee: draft.shipTo.trim()
        ? { ...draft.buyer, address: draft.shipTo }
        : draft.buyer,
      consigneeTaxNumber: draft.buyerTaxNumber,
      importer: draft.shipTo.trim()
        ? [draft.buyer.name, draft.buyer.address].filter(Boolean).join("\n")
        : "",
      // The same sale keeps the same number, so that customs and the bill agree.
      number: draft.number,
      date: today,
      reference: draft.reference,
      lines: draft.lines.map((line) => ({
        ...blank.lines[0],
        id: line.id,
        description: line.description,
        details: line.details,
        quantity: line.quantity,
        unit: line.unit,
        value: line.rate,
      })),
    };
  },
};
