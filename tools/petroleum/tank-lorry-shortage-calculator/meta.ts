import { Truck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "tank-lorry-shortage-calculator",
  name: "Tank Lorry Shortage Calculator",
  seoTitle: "Tank Lorry Shortage Calculator: Cooling or Real Loss?",
  description:
    "A tank lorry arrived short? Compare litres and temperature at loading and on arrival to see how much is only cooling and how much fuel is really missing.",
  tagline: "How much is only cooling, and how much is missing.",
  category: "petroleum",
  group: "fuel-stock",
  audiences: ["oil-and-gas-teams", "small-business"],
  keywords: [
    "tank lorry shortage calculation",
    "tt shortage petrol pump",
    "petrol temperature shrinkage",
    "fuel delivery shortage calculator",
    "tanker short delivery",
    "diesel volume temperature loss",
    "fuel temperature compensation calculator",
    "tank truck loss in transit",
    "petrol expansion per degree",
  ],
  icon: Truck,
  related: [
    "petrol-pump-stock-variation-calculator",
    "tank-stock-calculator",
    "fuel-density-calculator",
    "tank-dip-chart-generator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
