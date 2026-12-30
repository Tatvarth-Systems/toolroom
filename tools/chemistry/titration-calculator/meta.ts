import { TestTubes } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "titration-calculator",
  name: "Titration Calculator",
  seoTitle: "Titration Calculator: Assay, Blank and Standardisation",
  description:
    "Turn burette readings into percent, g/L or normality, with blank, back titration and dilution. Standardise NaOH, HCl, KMnO4 and more.",
  tagline: "From burette readings to a result, with blank, repeats and RSD.",
  category: "chemistry",
  group: "titration-and-instruments",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "titration calculator",
    "acid base titration calculator",
    "back titration calculation",
    "standardisation of naoh with khp",
    "assay by titration formula",
    "blank correction titration",
    "available chlorine titration calculation",
    "percent purity by titration",
    "normality from titration",
  ],
  icon: TestTubes,
  related: [
    "normality-calculator",
    "acid-dilution-calculator",
    "karl-fischer-calculator",
    "molarity-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
