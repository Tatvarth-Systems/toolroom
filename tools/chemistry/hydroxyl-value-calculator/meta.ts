import { Hexagon } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "hydroxyl-value-calculator",
  name: "Hydroxyl Value Calculator",
  seoTitle: "Hydroxyl Value Calculator: OH Number, Equivalent Weight",
  description:
    "Work out the hydroxyl value of a polyol or resin from a titration with acid value correction, its equivalent weight, and the isocyanate for any index.",
  tagline: "OH value, equivalent weight and the isocyanate to match.",
  category: "chemistry",
  group: "oils-resins-and-fuels",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "hydroxyl value calculation",
    "oh number calculator",
    "hydroxyl number to equivalent weight",
    "polyol equivalent weight",
    "isocyanate index calculator",
    "nco oh ratio calculation",
    "56100 hydroxyl value",
    "polyurethane mixing ratio calculator",
    "hydroxyl percent from oh value",
  ],
  icon: Hexagon,
  related: [
    "epoxy-hardener-ratio-calculator",
    "acid-value-calculator",
    "saponification-value-calculator",
    "titration-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
