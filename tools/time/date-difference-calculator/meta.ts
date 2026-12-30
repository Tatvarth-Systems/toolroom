import { CalendarRange } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "date-difference-calculator",
  name: "Date Difference Calculator",
  seoTitle: "Date Difference Calculator: Days Between Two Dates",
  description:
    "Count the days between two dates, also in weeks, months and weekdays, with or without the last day. For leave, notice periods, rent and deadlines.",
  tagline: "Count the days, weeks and months between two dates.",
  category: "time",
  group: "dates",
  audiences: ["small-business", "students", "hr-teams"],
  keywords: [
    "date difference calculator",
    "days between two dates",
    "how many days between dates",
    "day counter",
    "weeks between dates",
    "months between two dates",
    "number of days calculator",
    "date duration calculator",
  ],
  icon: CalendarRange,
  related: [
    "add-subtract-days-calculator",
    "working-days-calculator",
    "age-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
