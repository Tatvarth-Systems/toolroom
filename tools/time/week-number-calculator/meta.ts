import { CalendarDays } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "week-number-calculator",
  name: "Week Number Calculator",
  seoTitle: "Week Number Calculator: ISO Week of Any Date",
  description:
    "See today's week number, find the ISO week of any date, or turn a week number into its dates. Also shows the US week and the day of the year.",
  tagline: "Find the week number of a date, or the dates of a week.",
  category: "time",
  group: "dates",
  audiences: ["small-business", "data-analysts"],
  keywords: [
    "week number calculator",
    "what week is it",
    "current week number",
    "iso week number",
    "week number to date",
    "calendar week",
    "how many weeks in a year",
    "day of the year",
  ],
  icon: CalendarDays,
  related: [
    "date-difference-calculator",
    "add-subtract-days-calculator",
    "unix-timestamp-converter",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
