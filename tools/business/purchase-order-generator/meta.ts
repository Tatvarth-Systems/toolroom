import { ShoppingCart } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "purchase-order-generator",
  name: "Purchase Order Generator",
  seoTitle: "Purchase Order Generator: GST Format, Free PDF",
  description:
    "Make a purchase order with HSN codes, GST, a delivery date and terms, and download it as a PDF. IGST or CGST and SGST follows your supplier's state.",
  tagline: "Tell your supplier exactly what, how much and by when.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business", "finance"],
  keywords: [
    "purchase order generator",
    "purchase order format",
    "po format with gst",
    "purchase order format pdf",
    "purchase order maker online",
    "po generator india",
    "purchase order format for small business",
    "purchase order terms and conditions",
  ],
  icon: ShoppingCart,
  related: [
    "msme-interest-calculator",
    "gstin-validator",
    "delivery-challan-generator",
    "reorder-point-calculator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
