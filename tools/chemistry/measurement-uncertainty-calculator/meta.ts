import { Sigma } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "measurement-uncertainty-calculator",
  name: "Measurement Uncertainty Calculator",
  seoTitle: "Measurement Uncertainty Calculator with Full Budget",
  description:
    "Combine balance, flask, purity and repeatability into one uncertainty budget. Get the expanded uncertainty with k = 2 and a line for the report.",
  tagline: "Build an uncertainty budget and get the \u00b1 for your report.",
  category: "chemistry",
  group: "lab-quality",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "measurement uncertainty calculator",
    "uncertainty budget calculator",
    "expanded uncertainty k=2",
    "combined standard uncertainty",
    "uncertainty of measurement iso 17025",
    "rectangular distribution uncertainty",
    "nabl uncertainty calculation",
    "eurachem uncertainty example",
    "error propagation calculator",
  ],
  icon: Sigma,
  related: [
    "replicate-results-checker",
    "result-rounding-and-limit-checker",
    "proficiency-test-score-calculator",
    "calibration-curve-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
