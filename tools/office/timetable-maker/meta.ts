import { CalendarRange } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "timetable-maker",
  name: "Timetable Maker",
  seoTitle: "Timetable Maker: Class Schedule and Study Plan to Print",
  description:
    "Make a class timetable or study plan with colors, breaks and lesson counts. Let it fill free lessons, then print one page or save a picture. Free, no account.",
  tagline: "Make a class timetable or study plan and print it.",
  category: "office",
  group: "printables",
  audiences: ["students", "educators"],
  keywords: [
    "timetable maker",
    "class timetable maker",
    "school timetable generator",
    "study timetable maker",
    "weekly schedule maker",
    "college timetable",
    "time table format",
  ],
  icon: CalendarRange,
  related: [
    "printable-planner",
    "printable-calendar",
    "attendance-calculator",
    "staff-rota-maker",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
