import { Droplets } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "hydrotest-calculator",
  name: "Hydrotest Calculator",
  seoTitle: "Hydrotest Calculator: Pressure Drop, Temperature or Leak?",
  description:
    "Check whether the pressure drop in a pipeline hydrotest comes from temperature or from a leak, find air in the line, and plan test pressures by height.",
  tagline: "Is the pressure drop a leak, or did the water cool?",
  category: "petroleum",
  group: "pipelines",
  audiences: ["oil-and-gas-teams"],
  keywords: [
    "hydrotest calculator",
    "hydrostatic test pressure calculation",
    "hydrotest pressure drop temperature",
    "pipeline pressure test temperature correction",
    "hydrotest acceptance criteria 0.3 bar",
    "air volume calculation hydrotest",
    "hydrotest water volume",
    "24 hour hydrotest pipeline",
    "test pressure 95% smys",
  ],
  icon: Droplets,
  related: [
    "pipe-pressure-calculator",
    "pipeline-volume-calculator",
    "pipe-weight-calculator",
    "pig-tracking-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
