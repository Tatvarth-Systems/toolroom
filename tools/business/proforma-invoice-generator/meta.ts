import { FileClock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "proforma-invoice-generator",
  name: "Proforma Invoice Generator",
  seoTitle: "Proforma Invoice Generator: GST and Export PDF",
  description:
    "Make a proforma invoice in rupees or a foreign currency, ask for an advance, and download a PDF. Clearly marked as not a tax invoice. No sign-up.",
  tagline: "Send the bill before the sale, for an advance or an export order.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business", "finance"],
  keywords: [
    "proforma invoice generator",
    "proforma invoice format",
    "proforma invoice with gst",
    "proforma invoice for export",
    "proforma invoice for advance payment",
    "performa invoice format",
    "proforma invoice pdf",
    "pi format for export",
  ],
  icon: FileClock,
  related: [
    "gst-invoice-generator",
    "quotation-generator",
    "payment-receipt-generator",
    "amount-in-words",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
