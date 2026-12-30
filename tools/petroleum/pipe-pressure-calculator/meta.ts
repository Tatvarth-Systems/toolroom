import { Gauge } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pipe-pressure-calculator",
  name: "Pipe Pressure and Wall Calculator",
  seoTitle: "Pipe Pressure and Wall Thickness Calculator (Barlow, API 5L)",
  description:
    "Find the allowed pressure of a steel pipeline from size, wall and API 5L grade, or the wall for a design pressure. Barlow's formula with location class factors.",
  tagline: "Allowed pressure from the wall, or the wall for a pressure.",
  category: "petroleum",
  group: "pipelines",
  audiences: ["oil-and-gas-teams", "students"],
  keywords: [
    "pipe pressure calculator",
    "barlow formula calculator",
    "pipeline wall thickness calculation",
    "maop calculator",
    "api 5l pressure rating",
    "asme b31.8 design factor",
    "hoop stress calculator",
    "x65 pipe pressure rating",
    "location class design factor",
    "b31.4 wall thickness",
  ],
  icon: Gauge,
  related: [
    "hydrotest-calculator",
    "pipe-weight-calculator",
    "pressure-converter",
    "pipeline-volume-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
