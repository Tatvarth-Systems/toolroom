import { Target } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "proficiency-test-score-calculator",
  name: "Proficiency Test Score Calculator",
  seoTitle: "Z Score Calculator for Proficiency Tests: z, z\u2032, Zeta, En",
  description:
    "Work out z, z\u2032, zeta and En scores from your result and the assigned value, see what they mean, or estimate \u03c3 with the Horwitz function.",
  tagline: "See your z, z\u2032, zeta and En scores and what they mean.",
  category: "chemistry",
  group: "lab-quality",
  audiences: ["lab-teams"],
  keywords: [
    "proficiency testing z score",
    "z score calculator lab",
    "en number calculator",
    "zeta score calculator",
    "iso 13528 z score",
    "interlaboratory comparison score",
    "horwitz equation calculator",
    "pt score nabl",
    "ilc en score calculation",
  ],
  icon: Target,
  related: [
    "measurement-uncertainty-calculator",
    "replicate-results-checker",
    "control-chart-maker",
    "result-rounding-and-limit-checker",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
