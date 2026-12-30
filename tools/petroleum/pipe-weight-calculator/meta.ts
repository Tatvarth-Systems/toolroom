import { Weight } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pipe-weight-calculator",
  name: "Pipe Weight Calculator",
  seoTitle: "Pipe Weight Calculator: kg per Metre, Coating and Buoyancy",
  description:
    "Weight of steel line pipe per metre and per piece, with 3LPE and concrete coating, pipes per truck, and whether the pipeline floats at a river crossing.",
  tagline: "Weight per metre and per truck, and uplift under a river.",
  category: "petroleum",
  group: "pipelines",
  audiences: ["oil-and-gas-teams"],
  keywords: [
    "pipe weight calculator",
    "steel pipe weight per meter",
    "line pipe weight chart",
    "ms pipe weight calculator",
    "pipe weight with 3lpe coating",
    "concrete coated pipe weight",
    "pipeline buoyancy calculation",
    "pipes per truck",
    "24 inch pipe weight",
    "negative buoyancy pipeline river crossing",
  ],
  icon: Weight,
  related: [
    "pipe-pressure-calculator",
    "pipeline-volume-calculator",
    "hydrotest-calculator",
    "weight-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
