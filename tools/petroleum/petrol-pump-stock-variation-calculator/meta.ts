import { ClipboardCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "petrol-pump-stock-variation-calculator",
  name: "Petrol Pump Stock Variation Calculator",
  seoTitle: "Petrol Pump Stock Variation Calculator: Dip vs Book Stock",
  description:
    "Compare dip stock with book stock at a petrol pump, with the 4% limit and handling losses of the 2024 dealer guidelines of IOCL, BPCL and HPCL.",
  tagline: "Book stock against dip, with the guideline limits.",
  category: "petroleum",
  group: "fuel-stock",
  audiences: ["oil-and-gas-teams", "small-business"],
  keywords: [
    "stock variation petrol pump",
    "petrol pump stock calculation",
    "ms hsd stock variation limit",
    "marketing discipline guidelines stock variation",
    "4 percent tank stock variation",
    "petrol pump evaporation loss percentage",
    "dip stock vs book stock",
    "ro inspection stock reconciliation",
    "hsd handling loss petrol pump",
  ],
  icon: ClipboardCheck,
  related: [
    "petrol-pump-shift-calculator",
    "tank-lorry-shortage-calculator",
    "fuel-density-calculator",
    "tank-dip-chart-generator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
