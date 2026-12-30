import { ClockPlus } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "time-calculator",
  name: "Time Calculator",
  seoTitle: "Time Calculator: Add and Subtract Hours and Minutes",
  description:
    "Add up a list of hours, minutes and seconds, take times away, find the time between two clock times, or see what time it will be in 9 hours 45 minutes.",
  tagline: "Add and subtract hours, minutes and seconds, or move a clock time.",
  category: "time",
  group: "dates",
  audiences: ["students", "small-business", "educators"],
  keywords: [
    "time calculator",
    "add time calculator",
    "add hours and minutes",
    "subtract time",
    "time duration calculator",
    "hours between two times",
    "what time will it be in 8 hours",
    "add minutes and seconds",
    "total video length calculator",
  ],
  icon: ClockPlus,
  related: [
    "timesheet-calculator",
    "date-difference-calculator",
    "add-subtract-days-calculator",
    "running-pace-calculator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
