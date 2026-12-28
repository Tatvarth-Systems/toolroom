import { BriefcaseBusiness } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "working-days-calculator",
  name: "Working Days Calculator",
  seoTitle: "Working Days Calculator with Holidays and Saturdays Off",
  description:
    "Count working days between two dates, or find when a number of them ends. Handles Sunday-only weeks, 2nd and 4th Saturdays off and your own holidays.",
  tagline: "Count working days around weekends, Saturdays and holidays.",
  category: "time",
  group: "dates",
  audiences: ["small-business", "finance", "hr-teams"],
  keywords: [
    "working days calculator",
    "business days calculator",
    "number of working days in a month",
    "working days excluding holidays",
    "2nd and 4th saturday off",
    "business days from date",
    "office days calculator",
    "networkdays calculator",
  ],
  icon: BriefcaseBusiness,
  related: [
    "date-difference-calculator",
    "add-subtract-days-calculator",
    "timesheet-calculator",
    "gantt-chart-maker",
    "staff-rota-maker",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
