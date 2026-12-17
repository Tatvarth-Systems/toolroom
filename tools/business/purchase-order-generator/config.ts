import { BLANK_DRAFT } from "../_documents/draft";
import type { DocumentConfig } from "../_documents/types";
import { config as invoice } from "../gst-invoice-generator/config";

/** Purchase orders: here the visitor is the buyer, so the tax runs from the supplier's state to theirs. */
export const config: DocumentConfig = {
  slug: "purchase-order-generator",
  noun: "order",
  prefix: "PO",
  issuerBuys: true,
  party: { section: "Supplier", heading: "Order to", word: "supplier" },
  due: { form: "Needed by (optional)", paper: "Needed by", days: 14 },
  reference: {
    form: "Their quotation (optional)",
    paper: "Your quotation",
  },
  totalLabel: "Order total",
  counterSign: "Accepted by the supplier",
  modes: [
    {
      value: "gst",
      label: "Order with GST",
      title: "Purchase Order",
      hint: "If the supplier is registered and charges GST",
    },
    {
      value: "none",
      label: "Order without GST",
      title: "Purchase Order",
      hint: "If the supplier isn't registered, or is outside India",
      optionalGstin: true,
    },
  ],
  example: {
    ...BLANK_DRAFT,
    seller: invoice.example.seller,
    buyer: {
      name: "Sabar Paper Mart",
      address: "Shed 21, Vatva Estate\nAhmedabad 382445",
      gstin: "24AAAFS0000D1ZA",
      state: "24",
      email: "",
      phone: "",
    },
    number: "PO/26-27/001",
    date: "2026-12-17",
    dueDate: "2026-12-31",
    reference: "SPM/118",
    lines: [
      {
        id: "1",
        description: "Kraft paper rolls, 120 gsm",
        details: "Width 42 in, natural shade",
        code: "4804",
        quantity: "850",
        unit: "kg",
        rate: "46",
        discount: "",
        gstRate: "18",
      },
      {
        id: "2",
        description: "White back duplex board, 300 gsm",
        details: "",
        code: "4810",
        quantity: "400",
        unit: "kg",
        rate: "58.50",
        discount: "",
        gstRate: "18",
      },
    ],
    terms:
      "Payment 30 days after the goods and invoice arrive.\nQuote this order number on the invoice and challan.\nRolls with damp or torn edges will be returned.",
  },
};
