import { ChartSpline } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "calibration-curve-calculator",
  name: "Calibration Curve Calculator",
  seoTitle: "Calibration Curve Calculator with LOD, LOQ and Chart",
  description:
    "Paste your standards and read samples off the line, with slope, R\u00b2, detection and quantitation limits, weights and a chart to download.",
  tagline: "Paste standards, read off your samples, and save the chart.",
  category: "chemistry",
  group: "titration-and-instruments",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "calibration curve calculator",
    "standard curve calculator",
    "lod loq calculator",
    "linear regression calibration",
    "unknown concentration from absorbance",
    "detection limit from calibration curve",
    "weighted linear regression 1/x",
    "standard curve graph maker",
    "r squared calibration",
  ],
  icon: ChartSpline,
  related: [
    "beer-lambert-calculator",
    "dilution-calculator",
    "csv-chart-maker",
    "concentration-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
