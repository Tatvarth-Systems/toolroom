import { ReceiptText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "invoice-generator",
  name: "Invoice Generator",
  seoTitle: "Free Invoice Generator: Any Currency, VAT or No Tax",
  description:
    "Make a professional PDF invoice in dollars, pounds, euros and 32 more currencies, with VAT, GST, sales tax or none. No watermark and no account.",
  tagline: "Fill in one page, download a clean PDF and send it to your client.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business", "finance"],
  keywords: [
    "invoice generator",
    "free invoice generator",
    "invoice maker",
    "invoice template pdf",
    "freelance invoice",
    "vat invoice template",
    "sales tax invoice",
    "tax invoice template australia",
    "reverse charge invoice",
    "blank invoice",
    "contractor invoice",
  ],
  icon: ReceiptText,
  related: [
    "estimate-generator",
    "commercial-invoice-generator",
    "gst-invoice-generator",
    "e-invoice-generator",
    "uk-vat-calculator",
    "uk-late-payment-interest-calculator",
    "freelance-rate-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
});
