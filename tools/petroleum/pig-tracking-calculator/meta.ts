import { Timer } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pig-tracking-calculator",
  name: "Pig Tracking Calculator",
  seoTitle: "Pig Tracking Calculator: Pipeline Pig Speed and Arrival Time",
  description:
    "Work out when a pipeline pig passes each valve and reaches the receiver, from flow and pipe size. Add the times you see and the rest is corrected. Oil and gas.",
  tagline: "When the pig passes each point, so that someone is there in time.",
  category: "petroleum",
  group: "pipelines",
  audiences: ["oil-and-gas-teams"],
  keywords: [
    "pig tracking calculator",
    "pipeline pig speed calculator",
    "pig arrival time",
    "pig velocity calculator",
    "pigging time calculation",
    "pig launcher receiver time",
    "intelligent pigging schedule",
    "gas pipeline pig velocity",
    "pig tracking sheet",
  ],
  icon: Timer,
  related: [
    "pipeline-volume-calculator",
    "chainage-calculator",
    "hydrotest-calculator",
    "pipe-weight-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
