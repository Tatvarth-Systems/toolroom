import { Cylinder } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pipeline-volume-calculator",
  name: "Pipeline Volume Calculator",
  seoTitle: "Pipeline Volume Calculator: Line Fill, Batches, Gas Vented",
  description:
    "Find the line fill of a pipeline in KL or barrels, when a batch arrives, and how much natural gas a section holds or releases when it is vented.",
  tagline: "Line fill, batch arrival, and gas in a section before venting.",
  category: "petroleum",
  group: "pipelines",
  audiences: ["oil-and-gas-teams"],
  keywords: [
    "pipeline volume calculator",
    "line fill calculator",
    "pipeline line fill",
    "batch arrival time",
    "gas pipeline volume calculation",
    "pipeline blowdown volume",
    "vented gas calculation",
    "line pack calculator",
    "pipe volume per km",
    "linefill barrels",
  ],
  icon: Cylinder,
  related: [
    "pig-tracking-calculator",
    "pipe-weight-calculator",
    "hydrotest-calculator",
    "volume-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
