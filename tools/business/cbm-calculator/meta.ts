import { Container } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "cbm-calculator",
  name: "CBM Calculator",
  seoTitle: "CBM Calculator: Cartons, Pallets and Container Load",
  description:
    "Add up the cubic meters of your cartons in cm or inches. See the freight tons, and how many fit in a 20 or 40 foot container and on a pallet.",
  tagline: "Turn carton sizes into cubic meters, pallets and containers.",
  category: "business",
  group: "shipping",
  audiences: ["small-business"],
  keywords: [
    "cbm calculator",
    "cubic meter calculator",
    "container load calculator",
    "how many cartons fit in a 20ft container",
    "how many boxes fit on a pallet",
    "lcl cbm calculator",
    "cbm to cubic feet",
    "carton volume calculator",
    "40hc container capacity",
    "pallet calculator",
  ],
  icon: Container,
  related: [
    "dimensional-weight-calculator",
    "landed-cost-calculator",
    "commercial-invoice-generator",
    "packing-slip-generator",
    "reorder-point-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
});
