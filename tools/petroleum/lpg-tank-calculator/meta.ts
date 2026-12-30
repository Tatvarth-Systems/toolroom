import { Container } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "lpg-tank-calculator",
  name: "LPG Tank Calculator",
  seoTitle: "LPG Tank Calculator: Level % to Tonnes and Room to Fill",
  description:
    "Turn the level of an LPG bullet into tonnes of liquid and vapour, see how much more it may take by filling density, and how many days the stock will last.",
  tagline: "Tonnes in the tank, room for a delivery, days left.",
  category: "petroleum",
  group: "gas-and-safety",
  audiences: ["oil-and-gas-teams"],
  keywords: [
    "lpg bullet capacity calculation",
    "lpg tank level to tonnes",
    "lpg tank filling limit",
    "lpg filling density",
    "lpg density at temperature",
    "85 percent lpg tank fill",
    "lpg stock calculation",
    "rotogauge percent to kg",
    "bulk lpg tank calculator",
    "propane tank level calculator",
  ],
  icon: Container,
  related: [
    "industrial-fuel-cost-calculator",
    "tank-stock-calculator",
    "tank-dip-chart-generator",
    "petroleum-storage-licence-checker",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
