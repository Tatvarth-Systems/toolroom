import { Container } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "chlorine-dose-calculator",
  name: "Chlorine Dose Calculator for Water Tanks",
  seoTitle: "Chlorine Dose Calculator: Bleaching Powder for Tanks",
  description:
    "How much bleaching powder for a 1,000 litre tank? Get grams of powder or mL of hypochlorite for any tank, dose and strength, with steps and warnings.",
  tagline: "Bleaching powder or hypochlorite for any tank, step by step.",
  category: "chemistry",
  group: "water",
  audiences: ["lab-teams", "students"],
  keywords: [
    "bleaching powder dose for water tank",
    "chlorine dosage calculator",
    "how much bleaching powder for 1000 litres",
    "sodium hypochlorite dosing calculation",
    "tank disinfection chlorine 50 ppm",
    "calcium hypochlorite 65% dose",
    "available chlorine calculation",
    "overhead tank cleaning chlorine",
    "well chlorination calculator",
  ],
  icon: Container,
  related: [
    "drinking-water-standards-checker",
    "dilution-calculator",
    "concentration-converter",
    "volume-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
