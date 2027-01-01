import { CalendarCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "attendance-calculator",
  name: "Attendance Calculator",
  seoTitle: "Attendance Calculator: Classes You Can Miss for 75%",
  description:
    "Check your attendance percentage and see how many classes you can miss, or must attend in a row, to stay at 75% or any other limit.",
  tagline: "See how many classes you can miss, or must attend.",
  category: "calculators",
  group: "study",
  audiences: ["students", "educators"],
  keywords: [
    "attendance calculator",
    "75 attendance calculator",
    "bunk calculator",
    "attendance percentage calculator",
    "how many classes can i miss",
    "classes needed for 75 attendance",
    "college attendance calculator",
    "student attendance percentage",
  ],
  icon: CalendarCheck,
  related: [
    "percentage-calculator",
    "final-grade-calculator",
    "cgpa-calculator",
    "timetable-maker",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
