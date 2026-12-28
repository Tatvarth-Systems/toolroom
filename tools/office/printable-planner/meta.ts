import { NotebookPen } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "printable-planner",
  name: "Printable Planner",
  seoTitle: "Printable Planner: Daily, Weekly, Habit and Meal Pages",
  description:
    "Make planner pages for days, weeks, habits, meals and to-do lists, with or without dates. Pick the hours, paper and color, then print or save a PDF. Free.",
  tagline: "Print planner pages for days, weeks, habits and meals.",
  category: "office",
  group: "printables",
  audiences: ["students", "educators", "small-business"],
  keywords: [
    "printable planner",
    "daily planner printable",
    "weekly planner template",
    "habit tracker printable",
    "meal planner printable",
    "to do list printable",
    "undated planner pdf",
  ],
  icon: NotebookPen,
  related: [
    "printable-calendar",
    "timetable-maker",
    "graph-paper-generator",
    "pomodoro-timer",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
