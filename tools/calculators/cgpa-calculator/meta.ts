import { BookOpenCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "cgpa-calculator",
  name: "CGPA and SGPA Calculator",
  seoTitle: "CGPA and SGPA Calculator with Credits and Target Grade",
  description:
    "Work out your SGPA from subject credits and grades, or your CGPA from semesters, and find the average SGPA you need to reach a target CGPA.",
  tagline: "Work out SGPA and CGPA from credits, and plan for a target.",
  category: "calculators",
  group: "study",
  audiences: ["students", "educators"],
  keywords: [
    "cgpa calculator",
    "sgpa calculator",
    "sgpa to cgpa",
    "how to calculate cgpa",
    "semester grade calculator",
    "cgpa calculator with credits",
    "10 point gpa calculator",
    "target cgpa calculator",
  ],
  icon: BookOpenCheck,
  related: [
    "gpa-calculator",
    "cgpa-to-percentage-calculator",
    "final-grade-calculator",
    "average-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
