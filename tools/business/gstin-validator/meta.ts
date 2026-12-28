import { BadgeCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gstin-validator",
  name: "GSTIN Validator",
  seoTitle: "GSTIN Validator: Check One GST Number or a List",
  description:
    "Check if a GST number is correctly formed. Tests the state code, PAN and check digit, explains any mistake, and handles a whole vendor list at once.",
  tagline: "Catch mistyped GST numbers, one at a time or a whole list.",
  category: "business",
  group: "tax",
  audiences: ["small-business", "finance"],
  keywords: [
    "gstin validator",
    "gst number check",
    "gstin format",
    "gst number verification",
    "bulk gstin validator",
    "gstin check digit",
    "gst state code list",
    "pan from gstin",
    "gst number structure",
  ],
  icon: BadgeCheck,
  related: [
    "gst-invoice-generator",
    "gst-calculator",
    "tds-calculator",
    "gstr-2b-reconciliation",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
