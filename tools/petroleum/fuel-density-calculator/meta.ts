import { Fuel } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "fuel-density-calculator",
  name: "Fuel Density at 15\u00b0C Calculator",
  seoTitle: "Petrol and Diesel Density at 15\u00b0C Calculator, API Gravity",
  description:
    "Turn a hydrometer reading of petrol, diesel or crude into density at 15\u00b0C, compare it with the invoice, or see what to expect today. With API gravity.",
  tagline: "Correct a density reading to 15\u00b0C and check it.",
  category: "petroleum",
  group: "fuel-stock",
  audiences: ["lab-teams", "oil-and-gas-teams", "students", "small-business"],
  keywords: [
    "density at 15 degree calculator",
    "petrol density conversion table",
    "diesel density at 15",
    "astm table 53b calculator",
    "api gravity to density",
    "petrol pump density check",
    "volume correction factor 54b",
    "hsd density conversion",
    "fuel density temperature correction",
  ],
  icon: Fuel,
  related: [
    "viscosity-index-calculator",
    "volume-converter",
    "temperature-converter",
    "result-rounding-and-limit-checker",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "beta",
});
