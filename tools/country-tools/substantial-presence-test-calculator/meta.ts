import { CalendarDays } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "substantial-presence-test-calculator",
  name: "Substantial Presence Test Calculator",
  seoTitle: "Substantial Presence Test Calculator: US 183-Day Rule",
  description:
    "Enter your US visits to see if you meet the IRS substantial presence test, on which day you met it, and how many more days you can stay this year.",
  tagline: "Check if your days in the US make you a tax resident there.",
  category: "country-tools",
  group: "united-states",
  audiences: ["students", "finance", "hr-teams"],
  keywords: [
    "substantial presence test calculator",
    "183 day rule usa",
    "us tax residency calculator",
    "resident alien or nonresident alien",
    "days in us calculator",
    "snowbird day calculator",
    "form 8840 closer connection",
    "form 8843",
    "h1b tax residency",
  ],
  icon: CalendarDays,
  related: [
    "schengen-calculator",
    "date-difference-calculator",
    "us-paycheck-calculator",
    "time-zone-converter",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
  country: "US",
});
