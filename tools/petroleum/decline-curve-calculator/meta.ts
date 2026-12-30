import { TrendingDown } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "decline-curve-calculator",
  name: "Decline Curve Calculator",
  seoTitle: "Decline Curve Calculator: Arps Fit and Forecast from Excel",
  description:
    "Paste monthly production from Excel to fit exponential, hyperbolic and harmonic decline, with remaining volume, EUR and the date of the economic limit.",
  tagline: "Fit a well's decline and see what is still to come.",
  category: "petroleum",
  group: "wells",
  audiences: ["oil-and-gas-teams", "students"],
  keywords: [
    "decline curve analysis calculator",
    "arps decline curve",
    "exponential decline oil production",
    "hyperbolic decline calculator",
    "eur calculator",
    "production forecast excel",
    "economic limit well",
    "harmonic decline",
    "remaining reserves decline curve",
    "decline rate per year",
  ],
  icon: TrendingDown,
  related: [
    "hydrostatic-pressure-calculator",
    "annular-volume-calculator",
    "csv-chart-maker",
    "volume-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
