import { RotateCw } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "annular-volume-calculator",
  name: "Annular Volume Calculator",
  seoTitle: "Annular Volume Calculator: Bottoms Up, Strokes, Lag Time",
  description:
    "Work out annular volume, string volume, pump strokes and bottoms-up time for a well with casing, open hole and collars, plus mud speed in each section.",
  tagline: "Annulus, strokes and bottoms-up time for your well.",
  category: "petroleum",
  group: "wells",
  audiences: ["oil-and-gas-teams", "students"],
  keywords: [
    "annular volume calculator",
    "bottoms up time calculation",
    "lag time drilling calculator",
    "pump strokes calculator",
    "triplex pump output",
    "annular velocity calculator",
    "hole volume calculator",
    "drill string volume",
    "surface to bit strokes",
    "annular capacity bbl/ft",
  ],
  icon: RotateCw,
  related: [
    "hydrostatic-pressure-calculator",
    "pipeline-volume-calculator",
    "volume-converter",
    "decline-curve-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
