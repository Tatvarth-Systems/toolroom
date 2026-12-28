import { ChartLine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "cagr-calculator",
  name: "CAGR Calculator",
  seoTitle: "CAGR Calculator with ROI, Costs and Income",
  description:
    "Find the yearly growth rate and total ROI of an investment, with rent, dividends and costs included. Also finds a future value or the time to a target.",
  tagline: "Turn a start and end value into a yearly return you can compare.",
  category: "calculators",
  group: "finance",
  audiences: ["finance", "marketers", "data-analysts", "small-business"],
  keywords: [
    "cagr calculator",
    "roi calculator",
    "compound annual growth rate",
    "annualised return calculator",
    "investment return calculator",
    "property return calculator",
    "revenue growth rate",
    "cagr formula",
  ],
  icon: ChartLine,
  related: [
    "sip-calculator",
    "compound-interest-calculator",
    "percentage-calculator",
    "xirr-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
