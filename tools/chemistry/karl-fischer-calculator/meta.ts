import { GlassWater } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "karl-fischer-calculator",
  name: "Karl Fischer Water Content Calculator",
  seoTitle: "Karl Fischer Calculator: Water Content and Titre",
  description:
    "Work out water in percent and ppm from a volumetric or coulometric Karl Fischer titration, and the titre of the reagent from tartrate or water.",
  tagline: "Water in percent and ppm, and the daily titre of your reagent.",
  category: "chemistry",
  group: "titration-and-instruments",
  audiences: ["lab-teams"],
  keywords: [
    "karl fischer calculation",
    "kf factor calculation",
    "water content by karl fischer",
    "karl fischer titre calculation",
    "coulometric karl fischer ppm",
    "moisture content kf formula",
    "sodium tartrate dihydrate kf factor",
    "kf reagent standardisation",
  ],
  icon: GlassWater,
  related: [
    "titration-calculator",
    "concentration-converter",
    "normality-calculator",
    "percentage-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
