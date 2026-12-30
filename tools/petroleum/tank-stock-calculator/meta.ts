import { Cylinder } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "tank-stock-calculator",
  name: "Tank Stock Calculator",
  seoTitle: "Oil Tank Stock Calculator: Dip to KL at 15°C and Tonnes",
  description:
    "Turn a tank dip into KL at 15°C and tonnes: take off water and floating roof, correct for temperature by table 54, and compare before and after a transfer.",
  tagline: "From dip, water and temperature to KL at 15°C and tonnes.",
  category: "petroleum",
  group: "fuel-stock",
  audiences: ["oil-and-gas-teams", "small-business"],
  keywords: [
    "tank stock calculation",
    "dip to kl at 15 degree",
    "oil tank quantity calculation",
    "volume correction factor table 54b",
    "tank gauging calculation",
    "tov gov gsv calculation",
    "bunker quantity calculation",
    "kl to mt petroleum",
    "shore tank receipt calculation",
    "floating roof correction",
  ],
  icon: Cylinder,
  related: [
    "fuel-density-calculator",
    "barrels-to-tonnes-converter",
    "tank-dip-chart-generator",
    "tank-lorry-shortage-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
