import { TriangleAlert } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "ghs-label-maker",
  name: "GHS Label Maker",
  seoTitle: "GHS Label Maker: Pictograms, H and P Codes, Free to Print",
  description:
    "Paste the H and P codes of a safety data sheet and get a GHS label with pictograms, signal word and statements. Print at real size on A4 or Letter.",
  tagline: "From H-codes to a printed label with the right signs.",
  category: "chemistry",
  group: "safety-and-labels",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "ghs label generator",
    "ghs label template free",
    "hazard label maker",
    "chemical label printing",
    "h codes and p codes list",
    "ghs pictograms download",
    "clp label generator",
    "hazard statement lookup",
    "chemical drum label",
    "osha label maker",
  ],
  icon: TriangleAlert,
  related: [
    "lab-solution-label-maker",
    "chemical-storage-compatibility-checker",
    "cas-number-validator",
    "barcode-generator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
