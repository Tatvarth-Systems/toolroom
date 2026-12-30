import { AudioWaveform } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "system-suitability-calculator",
  name: "System Suitability Calculator",
  seoTitle: "System Suitability Calculator: Plates, Tailing, Resolution",
  description:
    "Check an HPLC or GC system before the samples: plate number, tailing factor, resolution, retention factor and RSD of injections against your own limits.",
  tagline: "Plates, tailing, resolution and RSD against your limits.",
  category: "chemistry",
  group: "pharma-and-production",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "system suitability parameters hplc",
    "theoretical plates calculator",
    "tailing factor formula",
    "resolution calculation hplc",
    "rsd of injections",
    "usp 621 system suitability",
    "capacity factor chromatography",
    "symmetry factor calculation",
    "maximum permitted rsd injections",
  ],
  icon: AudioWaveform,
  related: [
    "hplc-assay-calculator",
    "impurity-limit-calculator",
    "replicate-results-checker",
    "calibration-curve-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
