import { BLANK_DRAFT, partyState } from "../_documents/draft";
import { computeTotals } from "../_documents/totals";
import type { DocumentConfig, DocumentDraft } from "../_documents/types";
import { hidesPrices } from "../_documents/view";
import { config as invoice } from "../gst-invoice-generator/config";

/** Goods worth more than this need an e-way bill to move (rule 138 of the CGST Rules). */
const EWAY_BILL_LIMIT = 50_000;

const JOB_WORK = "Job work";

/** Adds the reminders about e-way bills and values that only a challan needs. */
const checkChallan = (draft: DocumentDraft): string[] => {
  const problems: string[] = [];
  const ewayBill = draft.ewayBill.replace(/\s/g, "");
  if (ewayBill && !/^\d{12}$/.test(ewayBill))
    problems.push("Check the e-way bill number. It should have 12 digits.");
  if (draft.mode === "none") return problems;

  if (hidesPrices(config, draft))
    problems.push(
      "Add the value of the goods. GST rules want it on a challan from a registered business.",
    );
  if (ewayBill) return problems;
  const from = partyState(draft.seller);
  const to = partyState(draft.buyer);
  if (draft.reason === JOB_WORK && from && to && from !== to) {
    problems.push(
      "Job work sent to another state needs an e-way bill, whatever the value.",
    );
  } else if (computeTotals(draft).total > EWAY_BILL_LIMIT) {
    problems.push(
      "Goods worth over ₹50,000 usually need an e-way bill. Add its number if you have one.",
    );
  }
  return problems;
};

/** Delivery challans: goods that move without a tax invoice, laid out as rule 55 asks. */
export const config: DocumentConfig = {
  slug: "delivery-challan-generator",
  noun: "challan",
  prefix: "DC",
  statutory: true,
  transport: true,
  optionalPrices: true,
  copySet: "challan",
  party: { section: "Going to", heading: "Consignee", word: "consignee" },
  reference: {
    form: "Invoice or order (optional)",
    paper: "Invoice or order",
    date: { form: "Its date (optional)", paper: "Dated" },
  },
  totalLabel: "Value of goods",
  counterSign: "Goods received in good condition by",
  reasons: [
    JOB_WORK,
    "Return after job work",
    "Sent on approval",
    "Own branch or godown",
    "Exhibition or demonstration",
    "Repair or replacement",
    "Part of a larger consignment",
    "Quantity not known at dispatch",
    "Supply, invoice to follow",
  ],
  modes: [
    {
      value: "supply",
      label: "The goods aren't being sold",
      title: "Delivery Challan",
      hint: "Job work, approval, your own branch, repair. Shows value, no tax",
    },
    {
      value: "gst",
      label: "The goods are being sold",
      title: "Delivery Challan",
      hint: "Adds the GST rate and amount, as rule 55 asks for a supply",
    },
    {
      value: "none",
      label: "I'm not registered for GST",
      title: "Delivery Challan",
      hint: "A plain delivery note. Prices are optional",
    },
  ],
  check: checkChallan,
  example: {
    ...BLANK_DRAFT,
    mode: "supply",
    seller: invoice.example.seller,
    buyer: {
      name: "Rohini Lamination Works",
      address: "Gala 6, Bhosari MIDC\nPune 411026",
      gstin: "27AAAFR0000E1Z3",
      state: "27",
      email: "",
      phone: "",
    },
    number: "DC/26-27/001",
    date: "2026-12-17",
    reason: JOB_WORK,
    transporter: "Own vehicle, driver Suresh",
    vehicle: "MH12AB0000",
    lines: [
      {
        id: "1",
        description: "Printed board sheets, 300 gsm",
        details: "For matt lamination and die cutting",
        code: "4810",
        quantity: "2400",
        unit: "sheets",
        rate: "9.50",
        discount: "",
        gstRate: "18",
      },
      {
        id: "2",
        description: "Cutting die, gift box",
        details: "To come back with the goods",
        code: "8207",
        quantity: "1",
        unit: "pc",
        rate: "3800",
        discount: "",
        gstRate: "18",
      },
    ],
    copies: "goods",
    notes:
      "Sent for job work, not for sale. To be returned after lamination and cutting.",
  },
};

/** A challan for goods that weren't being sold still turns into a tax invoice, not a bill of supply. */
export const challanToInvoice = (
  draft: DocumentDraft,
): Partial<DocumentDraft> => (draft.mode === "supply" ? { mode: "gst" } : {});
