import { ReceiptIndianRupee } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gst-calculator",
  name: "GST Calculator",
  seoTitle: "GST Calculator: Add or Remove GST, CGST, SGST, IGST",
  description:
    "Add GST to an amount or take it out of a price, split into CGST and SGST or IGST. All current rates, plus 12% and 28% for older invoices.",
  tagline: "Add or remove GST, split into CGST and SGST or IGST.",
  category: "business",
  group: "tax",
  audiences: ["small-business", "finance", "marketers"],
  keywords: [
    "gst calculator",
    "reverse gst calculator",
    "gst inclusive calculator",
    "remove gst from total",
    "cgst sgst calculator",
    "igst calculator",
    "18 percent gst calculator",
    "gst calculator india",
    "gst exclusive amount",
  ],
  icon: ReceiptIndianRupee,
  related: [
    "gst-invoice-generator",
    "gstin-validator",
    "tds-calculator",
    "gstr-2b-reconciliation",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
  featured: true,
});
