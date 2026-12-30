import { LandPlot } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "rou-compensation-calculator",
  name: "ROU Compensation Calculator",
  seoTitle: "ROU Compensation Calculator for Pipeline Land (1962 Act)",
  description:
    "Work out compensation for a pipeline through farm land in India: 10% of market value for the right of user, plus crops, trees and other damage.",
  tagline: "Ten per cent of the land value, plus crops, trees and damage.",
  category: "petroleum",
  group: "integrity-and-land",
  audiences: ["oil-and-gas-teams"],
  keywords: [
    "rou compensation calculator",
    "right of user compensation",
    "pipeline land compensation india",
    "p&mp act 1962 compensation",
    "10 percent market value pipeline",
    "gas pipeline farmer compensation",
    "crop compensation pipeline",
    "row compensation pipeline",
    "pipeline through agricultural land",
  ],
  icon: LandPlot,
  related: [
    "land-area-converter",
    "kml-distance-and-area-calculator",
    "chainage-calculator",
    "gps-coordinate-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "beta",
});
