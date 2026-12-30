import { PlugZap } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "cathodic-protection-survey-checker",
  name: "CP Survey Checker",
  seoTitle: "CP Survey Checker: Pipe-to-Soil Potentials from Excel",
  description:
    "Paste pipe-to-soil potentials from Excel and see which test posts fail the -850 mV or 100 mV criterion, joined into stretches and drawn along the line.",
  tagline: "Which test posts fail, and where the stretch begins.",
  category: "petroleum",
  group: "integrity-and-land",
  audiences: ["oil-and-gas-teams"],
  keywords: [
    "cathodic protection survey",
    "pipe to soil potential criteria",
    "psp survey analysis",
    "cp survey excel",
    "-850 mv criterion",
    "100 mv shift criterion",
    "on off potential survey",
    "tlp reading pipeline",
    "close interval potential survey chart",
    "cathodic protection overprotection limit",
  ],
  icon: PlugZap,
  related: [
    "corroded-pipe-strength-calculator",
    "chainage-calculator",
    "csv-chart-maker",
    "pipe-pressure-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
