import { Warehouse } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "chemical-storage-compatibility-checker",
  name: "Chemical Storage Checker",
  seoTitle: "Chemical Storage Compatibility Checker and Chart",
  description:
    "List the chemicals in your store and see which pairs must be kept apart and why, with a way to split them into cupboards. Acids, solvents, oxidizers and more.",
  tagline: "See which chemicals must not share a shelf, and why.",
  category: "chemistry",
  group: "safety-and-labels",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "chemical compatibility chart storage",
    "chemical storage segregation",
    "incompatible chemicals list",
    "chemical segregation chart",
    "which chemicals should not be stored together",
    "acid and base storage",
    "oxidizer and flammable storage",
    "laboratory chemical storage groups",
    "chemical storage matrix",
  ],
  icon: Warehouse,
  related: [
    "ghs-label-maker",
    "lab-solution-label-maker",
    "acid-dilution-calculator",
    "chlorine-dose-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "beta",
});
