import { CalendarPlus } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "add-subtract-days-calculator",
  name: "Add or Subtract Days Calculator",
  seoTitle: "Add or Subtract Days From a Date: Date Calculator",
  description:
    "Find the date 30, 45 or 90 days from today or from any date, before or after. Add or subtract days, weeks, months, years or weekdays.",
  tagline: "Find the date a number of days before or after another.",
  category: "time",
  group: "dates",
  audiences: ["small-business", "students"],
  keywords: [
    "add days to date",
    "date calculator",
    "90 days from today",
    "30 days from today",
    "subtract days from date",
    "45 days from date",
    "what date is 60 days from now",
    "weeks from today calculator",
  ],
  icon: CalendarPlus,
  related: [
    "date-difference-calculator",
    "working-days-calculator",
    "week-number-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
