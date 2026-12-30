import { ChartLine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "control-chart-maker",
  name: "Control Chart Maker",
  seoTitle: "Control Chart Maker: Levey-Jennings and Westgard Rules",
  description:
    "Paste your control sample results and get a Levey-Jennings chart with 1, 2 and 3 SD lines. Westgard rules mark what needs a look. Save as PDF or PNG.",
  tagline: "Levey-Jennings charts with Westgard rules, ready to print.",
  category: "chemistry",
  group: "lab-quality",
  audiences: ["lab-teams", "students"],
  keywords: [
    "levey jennings chart maker",
    "control chart maker",
    "westgard rules calculator",
    "qc chart generator",
    "shewhart chart online",
    "lj chart excel alternative",
    "control limits calculator",
    "quality control chart lab",
    "13s 22s r4s 41s 10x rules",
  ],
  icon: ChartLine,
  related: [
    "replicate-results-checker",
    "measurement-uncertainty-calculator",
    "calibration-curve-calculator",
    "csv-chart-maker",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
