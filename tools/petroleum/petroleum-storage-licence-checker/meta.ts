import { ScrollText } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "petroleum-storage-licence-checker",
  name: "Petroleum Storage Licence Checker",
  seoTitle: "Petroleum Storage Licence Checker: PESO Limits for Diesel",
  description:
    "Check if storing diesel, petrol or furnace oil in India needs a licence. Enter litres and tank size to see the limit, the form and the office that grants it.",
  tagline: "Do you need a licence for this much fuel in India?",
  category: "petroleum",
  group: "gas-and-safety",
  audiences: ["oil-and-gas-teams", "small-business"],
  keywords: [
    "peso licence for diesel storage",
    "diesel storage limit without licence",
    "petroleum class a b c",
    "petroleum rules 2002 licence",
    "class b petroleum 2500 litres",
    "furnace oil storage licence",
    "form xv petroleum licence",
    "dg set diesel storage rules india",
    "consumer pump licence peso",
  ],
  icon: ScrollText,
  related: [
    "tank-dip-chart-generator",
    "lpg-tank-calculator",
    "fuel-density-calculator",
    "tank-stock-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "beta",
});
