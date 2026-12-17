import { FilePenLine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "quotation-generator",
  name: "Quotation Generator",
  seoTitle: "Quotation Generator with GST: Free PDF Format",
  description:
    "Make a quotation with GST, a validity date and an advance, and save it as a PDF. Turn it into a proforma or invoice when the customer says yes.",
  tagline:
    "Write a quotation, set how long it stands, turn it into an invoice later.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business", "finance"],
  keywords: [
    "quotation generator",
    "quotation format with gst",
    "quotation maker online",
    "price quotation format pdf",
    "free quotation maker",
    "quotation format for services",
    "quotation with advance payment",
    "quotation to invoice",
  ],
  icon: FilePenLine,
  related: [
    "proforma-invoice-generator",
    "gst-invoice-generator",
    "freelance-rate-calculator",
    "purchase-order-generator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
