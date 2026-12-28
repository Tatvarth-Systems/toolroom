import { Package } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "packing-slip-generator",
  name: "Packing Slip Generator",
  seoTitle: "Packing Slip and Export Packing List Maker",
  description:
    "Make a packing slip or an export packing list with box numbers, net and gross weight, and no prices. Fill it in from your invoice. Free PDF.",
  tagline: "Show what is in each box, with weights and without prices.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business"],
  keywords: [
    "packing slip generator",
    "packing slip format",
    "packing list format for export",
    "packing list generator",
    "packing slip without price",
    "box wise packing list",
    "net weight gross weight packing list",
    "packing slip pdf",
  ],
  icon: Package,
  related: [
    "commercial-invoice-generator",
    "gst-invoice-generator",
    "delivery-challan-generator",
    "barcode-generator",
    "purchase-order-generator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-29",
  status: "stable",
});
