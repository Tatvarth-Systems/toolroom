import { FileMinus } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "credit-note-generator",
  name: "Credit Note Generator",
  seoTitle: "Credit Note and Debit Note Generator under GST",
  description:
    "Make a GST credit note or debit note against an invoice, with the original number, date and reason. Checks the 30 November deadline. Free PDF.",
  tagline: "Correct an invoice that was too high, or too low, the GST way.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business", "finance"],
  keywords: [
    "credit note generator",
    "credit note format under gst",
    "debit note format under gst",
    "debit note generator",
    "sales return credit note",
    "credit note for discount",
    "credit note time limit gst",
    "credit note pdf",
  ],
  icon: FileMinus,
  related: [
    "gst-invoice-generator",
    "gst-calculator",
    "gstin-validator",
    "delivery-challan-generator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
