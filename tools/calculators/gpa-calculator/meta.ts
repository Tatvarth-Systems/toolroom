import { GraduationCap } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gpa-calculator",
  name: "GPA Calculator",
  seoTitle: "GPA Calculator: Term, Cumulative and Weighted on a 4.0 Scale",
  description:
    "Work out your college or high school GPA on the 4.0 scale, weighted or unweighted, add past credits and see what you need to reach a target.",
  tagline: "Find your GPA, weighted or not, and what it takes to raise it.",
  category: "calculators",
  group: "study",
  audiences: ["students", "educators"],
  keywords: [
    "gpa calculator",
    "college gpa calculator",
    "high school gpa calculator",
    "weighted gpa calculator",
    "cumulative gpa calculator",
    "4.0 scale",
    "how to raise my gpa",
    "semester gpa calculator",
    "letter grade to gpa",
  ],
  icon: GraduationCap,
  related: [
    "final-grade-calculator",
    "cgpa-calculator",
    "citation-generator",
    "average-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
});
