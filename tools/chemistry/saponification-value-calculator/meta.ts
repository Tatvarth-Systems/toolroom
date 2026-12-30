import { SoapDispenserDroplet } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "saponification-value-calculator",
  name: "Saponification Value Calculator",
  seoTitle: "Saponification Value Calculator with Lye for Soap",
  description:
    "Get the saponification and ester value from a back titration, or the NaOH or KOH for a soap recipe with superfat, purity and water. With values of 13 oils.",
  tagline: "SAP value from the lab, and the lye for a batch of soap.",
  category: "chemistry",
  group: "oils-resins-and-fuels",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "saponification value calculator",
    "saponification number formula",
    "sap value of oils",
    "lye calculator naoh",
    "koh to naoh conversion soap",
    "soap superfat calculation",
    "ester value calculation",
    "saponification value of coconut oil",
    "caustic soda for soap making",
  ],
  icon: SoapDispenserDroplet,
  related: [
    "acid-value-calculator",
    "hydroxyl-value-calculator",
    "titration-calculator",
    "molar-mass-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
