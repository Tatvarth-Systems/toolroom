import { CalendarClock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "staff-rota-maker",
  name: "Staff Rota Maker",
  seoTitle: "Staff Rota Maker: Free Shift Schedule to Print or Send",
  description:
    "Plan shifts for your staff and let the tool fill the gaps. It checks hours, rest and days off, then gives you a sheet to print, a picture or a message.",
  tagline: "Plan shifts, share them fairly and send everyone their week.",
  category: "office",
  group: "planning",
  audiences: ["hr-teams", "small-business"],
  keywords: [
    "staff rota maker",
    "shift schedule maker",
    "duty roster maker",
    "employee schedule template",
    "rota generator free",
    "weekly shift planner",
    "duty chart format",
    "24 hour shift schedule",
  ],
  icon: CalendarClock,
  related: [
    "timesheet-calculator",
    "org-chart-maker",
    "working-days-calculator",
    "salary-slip-generator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
