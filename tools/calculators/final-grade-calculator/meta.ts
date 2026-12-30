import { Target } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "final-grade-calculator",
  name: "Final Exam Marks Calculator",
  seoTitle: "Final Exam Marks Calculator: What Do I Need to Pass?",
  description:
    "Find the marks you need in the final exam to pass or reach a target, from your internal marks or from a weighted grade, with separate pass marks.",
  tagline: "Find the marks you need in the final to reach your target.",
  category: "calculators",
  group: "study",
  audiences: ["students", "educators"],
  keywords: [
    "final exam calculator",
    "marks needed to pass calculator",
    "final grade calculator",
    "what do i need on my final",
    "internal and external marks calculator",
    "how much do i need in finals",
    "pass marks calculator",
    "end semester marks calculator",
  ],
  icon: Target,
  related: [
    "gpa-calculator",
    "cgpa-calculator",
    "percentage-calculator",
    "attendance-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
