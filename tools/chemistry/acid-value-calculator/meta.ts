import { Droplet } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "acid-value-calculator",
  name: "Acid Value and FFA Calculator",
  seoTitle: "Acid Value Calculator: Acid Number, TAN and FFA",
  description:
    "Work out the acid value of an oil, resin or solvent from a KOH titration with blank, and turn it into free fatty acid as oleic, palmitic or lauric acid.",
  tagline: "Acid value and free fatty acid from your titration.",
  category: "chemistry",
  group: "oils-resins-and-fuels",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "acid value calculator",
    "acid number calculation",
    "free fatty acid calculation formula",
    "ffa to acid value conversion",
    "total acid number calculator",
    "acid value of oil formula",
    "ffa as oleic acid",
    "tan calculation astm d974",
    "acid value of resin",
  ],
  icon: Droplet,
  related: [
    "saponification-value-calculator",
    "hydroxyl-value-calculator",
    "titration-calculator",
    "replicate-results-checker",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
