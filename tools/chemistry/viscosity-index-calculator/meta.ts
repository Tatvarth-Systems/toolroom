import { Thermometer } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "viscosity-index-calculator",
  name: "Viscosity Index Calculator",
  seoTitle: "Viscosity Index Calculator for 40\u00b0C and 100\u00b0C",
  description:
    "Work out the viscosity index of an oil from its viscosity at 40 and 100\u00b0C or from flow times and tube constants, with L, H and the procedure used.",
  tagline: "How well an oil keeps its thickness when it gets hot.",
  category: "chemistry",
  group: "oils-resins-and-fuels",
  audiences: ["lab-teams", "students", "oil-and-gas-teams"],
  keywords: [
    "viscosity index calculator",
    "astm d2270 calculator",
    "iso 2909 viscosity index",
    "kinematic viscosity from flow time",
    "viscometer tube constant calculation",
    "vi of lubricating oil",
    "l and h values viscosity index",
    "cst to cp conversion",
    "viscosity at 40 and 100",
  ],
  icon: Thermometer,
  related: [
    "fuel-density-calculator",
    "acid-value-calculator",
    "result-rounding-and-limit-checker",
    "temperature-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
