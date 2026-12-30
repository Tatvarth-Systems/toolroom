import { Tags } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "lab-solution-label-maker",
  name: "Lab Solution Label Maker",
  seoTitle: "Lab Solution Label Maker: Strength, Expiry and QR Code",
  description:
    "Print labels for reagent bottles and volumetric flasks with name, strength, lot, date prepared, use-by date and a QR code, on common A4 and Letter sheets.",
  tagline: "Sheets of reagent labels with use-by dates and QR codes.",
  category: "chemistry",
  group: "safety-and-labels",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "reagent label template",
    "chemical solution label format",
    "laboratory solution label",
    "volumetric solution label",
    "reagent preparation label",
    "lab bottle labels printable",
    "solution expiry date label",
    "glp reagent labelling",
    "buffer label template",
  ],
  icon: Tags,
  related: [
    "ghs-label-maker",
    "molarity-calculator",
    "dilution-calculator",
    "qr-code-generator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
