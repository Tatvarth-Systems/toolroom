import { Globe } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "commercial-invoice-generator",
  name: "Commercial Invoice Generator",
  seoTitle: "Commercial Invoice Generator for Customs, Free PDF",
  description:
    "Fill in a commercial invoice for international shipping with HS codes, origin, Incoterms and weights. It warns you about gaps that delay customs.",
  tagline:
    "The paper customs wants with your parcel, checked before you print.",
  category: "business",
  group: "invoicing",
  audiences: ["small-business", "finance"],
  keywords: [
    "commercial invoice generator",
    "commercial invoice template",
    "customs invoice",
    "commercial invoice for international shipping",
    "commercial invoice pdf",
    "proforma invoice for customs",
    "commercial invoice with hs code",
    "export invoice template",
    "gift customs invoice",
  ],
  icon: Globe,
  related: [
    "invoice-generator",
    "packing-slip-generator",
    "landed-cost-calculator",
    "dimensional-weight-calculator",
    "cbm-calculator",
    "proforma-invoice-generator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
});
