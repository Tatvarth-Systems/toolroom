import { TestTubes } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "bod-cod-calculator",
  name: "BOD and COD Calculator",
  seoTitle: "BOD and COD Calculator: Dilution, Seed and Titration",
  description:
    "Work out BOD from oxygen readings with dilution and seed correction, and COD from a dichromate titration. Shows which bottles count and plans volumes.",
  tagline: "BOD and COD of wastewater, with the bottles that count.",
  category: "chemistry",
  group: "water",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "bod calculator",
    "cod calculator",
    "bod5 formula",
    "cod calculation formula titration",
    "bod 3 days 27 degree calculation",
    "seed correction factor bod",
    "bod dilution calculation",
    "wastewater bod cod calculation",
    "fas titration cod",
  ],
  icon: TestTubes,
  related: [
    "titration-calculator",
    "dilution-calculator",
    "replicate-results-checker",
    "normality-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
