import { ChartSpline } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "xirr-calculator",
  name: "XIRR Calculator",
  seoTitle: "XIRR Calculator: Yearly Return for SIPs and Any Dates",
  description:
    "Paste your payments with their dates and find the real yearly return of a SIP, shares or property. Gives the same figure as XIRR in Excel.",
  tagline: "Find the yearly return of payments made on any dates.",
  category: "calculators",
  group: "savings",
  audiences: ["finance"],
  keywords: [
    "xirr calculator",
    "xirr calculator for sip",
    "xirr calculator online",
    "mutual fund return calculator",
    "irregular cash flow return",
    "xirr vs cagr",
    "xirr without excel",
    "calculate return on investment with dates",
  ],
  icon: ChartSpline,
  related: [
    "cagr-calculator",
    "sip-calculator",
    "swp-calculator",
    "compound-interest-calculator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
