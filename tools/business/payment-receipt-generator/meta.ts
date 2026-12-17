import { ReceiptIndianRupee } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "payment-receipt-generator",
  name: "Payment Receipt Generator",
  seoTitle: "Payment Receipt Generator and GST Receipt Voucher",
  description:
    "Make a payment receipt with the amount in words, balance due and space for a revenue stamp, or a GST receipt voucher for an advance. Free PDF.",
  tagline: "Give a proper receipt for cash, UPI, cheque or an advance.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business", "finance"],
  keywords: [
    "payment receipt generator",
    "payment receipt format",
    "cash receipt format",
    "receipt voucher under gst",
    "advance payment receipt format",
    "money receipt format",
    "receipt with revenue stamp",
    "payment received receipt pdf",
  ],
  icon: ReceiptIndianRupee,
  related: [
    "gst-invoice-generator",
    "amount-in-words",
    "proforma-invoice-generator",
    "upi-qr-code-generator",
    "rent-receipt-generator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
