import { GraduationCap } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "cgpa-to-percentage-calculator",
  name: "CGPA to Percentage Calculator",
  seoTitle: "CGPA to Percentage Calculator: 9.5, 10 and VTU Formulas",
  description:
    "Convert CGPA to percentage, or percentage to CGPA, with the 9.5, ×10, VTU and JNTUH formulas side by side. Or enter your own university's rule.",
  tagline: "Turn a CGPA into a percentage with the rule your university uses.",
  category: "calculators",
  group: "study",
  audiences: ["students", "educators"],
  keywords: [
    "cgpa to percentage",
    "cgpa to percentage calculator",
    "percentage to cgpa",
    "cgpa 9.5 formula",
    "vtu cgpa to percentage",
    "convert cgpa into percentage",
    "10 point cgpa to percentage",
    "anna university cgpa to percentage",
  ],
  icon: GraduationCap,
  related: [
    "cgpa-calculator",
    "percentage-calculator",
    "final-grade-calculator",
    "resume-builder",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
