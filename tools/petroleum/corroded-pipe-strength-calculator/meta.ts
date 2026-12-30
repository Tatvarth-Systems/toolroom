import { ShieldAlert } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "corroded-pipe-strength-calculator",
  name: "Corroded Pipe Strength Calculator",
  seoTitle: "Corroded Pipe Strength Calculator: B31G and Modified B31G",
  description:
    "Check measured corrosion on a steel pipeline by ASME B31G and modified B31G. Enter depth and length of the metal loss to see the pressure it still carries.",
  tagline: "What pressure a corroded spot still carries, by B31G.",
  category: "petroleum",
  group: "integrity-and-land",
  audiences: ["oil-and-gas-teams"],
  keywords: [
    "b31g calculator",
    "modified b31g calculation",
    "corroded pipe remaining strength",
    "pipeline corrosion assessment",
    "metal loss pipeline safe pressure",
    "rstreng 0.85dl",
    "corrosion depth percent wall",
    "folias factor calculation",
    "ili metal loss assessment",
  ],
  icon: ShieldAlert,
  related: [
    "pipe-pressure-calculator",
    "cathodic-protection-survey-checker",
    "hydrotest-calculator",
    "pipe-weight-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "beta",
});
