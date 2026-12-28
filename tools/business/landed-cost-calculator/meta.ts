import { Ship } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "landed-cost-calculator",
  name: "Landed Cost Calculator",
  seoTitle: "Landed Cost Calculator: Import Duty, VAT and Freight",
  description:
    "Work out what imported goods really cost per piece, with freight, customs duty, import VAT or GST and US fees. For the US, UK, EU, Canada and Australia.",
  tagline: "Know the real cost of each piece before you order from abroad.",
  category: "business",
  group: "shipping",
  audiences: ["small-business", "finance"],
  keywords: [
    "landed cost calculator",
    "import duty calculator",
    "import cost calculator",
    "customs duty calculator",
    "import vat calculator",
    "cost of importing from china",
    "tariff calculator",
    "landed cost per unit",
    "merchandise processing fee calculator",
    "cif value calculator",
  ],
  icon: Ship,
  related: [
    "cbm-calculator",
    "dimensional-weight-calculator",
    "commercial-invoice-generator",
    "margin-calculator",
    "online-seller-profit-calculator",
    "uk-vat-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
});
