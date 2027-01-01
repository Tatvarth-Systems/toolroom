import { Cake } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "age-calculator",
  name: "Age Calculator",
  seoTitle: "Age Calculator: Exact Age in Years, Months and Days",
  description:
    "Find your exact age in years, months and days, today or on the date a form asks about, with total days lived and the weekday of your next birthday.",
  tagline: "Find an exact age today, or on any date a form asks about.",
  category: "calculators",
  group: "everyday",
  audiences: ["students", "educators", "job-seekers"],
  keywords: [
    "age calculator",
    "age calculator by date of birth",
    "exact age calculator",
    "how old am i",
    "age as on date calculator",
    "age in days",
    "date of birth calculator",
    "age for exam form",
  ],
  icon: Cake,
  related: [
    "date-difference-calculator",
    "add-subtract-days-calculator",
    "due-date-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
