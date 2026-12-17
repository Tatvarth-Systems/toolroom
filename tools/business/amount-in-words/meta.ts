import { WholeWord } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "amount-in-words",
  name: "Amount in Words Converter",
  seoTitle: "Amount in Words: Rupees in Lakh and Crore, Hindi too",
  description:
    "Turn an amount into words for a cheque or invoice, in lakh and crore, with paise. English or Hindi, one amount or a whole list you can paste into Excel.",
  tagline: "Rupees in words for cheques and bills, in English or Hindi.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business", "finance"],
  keywords: [
    "amount in words",
    "rupees in words",
    "number to words in lakhs and crores",
    "cheque amount in words",
    "amount in words in hindi",
    "rupees in words converter",
    "number to words for excel",
    "paise in words",
  ],
  icon: WholeWord,
  related: [
    "payment-receipt-generator",
    "gst-invoice-generator",
    "salary-slip-generator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
