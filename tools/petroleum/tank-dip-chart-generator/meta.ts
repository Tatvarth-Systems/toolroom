import { Ruler } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "tank-dip-chart-generator",
  name: "Tank Dip Chart Generator",
  seoTitle: "Tank Dip Chart Generator: Diesel Tank Litres by cm",
  description:
    "Make a dip chart for a horizontal, vertical or box-shaped fuel tank from its dimensions. See litres for every cm or mm, print it on A4 or save it as CSV.",
  tagline: "A printable chart of litres for every cm of dip.",
  category: "petroleum",
  group: "fuel-stock",
  audiences: ["oil-and-gas-teams", "small-business"],
  keywords: [
    "tank dip chart generator",
    "diesel tank dip chart",
    "horizontal tank volume calculator",
    "underground tank dip chart",
    "20 kl tank dip chart",
    "fuel tank calibration chart",
    "dipstick chart litres",
    "cylindrical tank litres by depth",
    "tank strapping chart",
    "dg set diesel tank chart",
  ],
  icon: Ruler,
  related: [
    "tank-stock-calculator",
    "petrol-pump-stock-variation-calculator",
    "petrol-pump-shift-calculator",
    "graph-paper-generator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
