import { HardHat } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "incident-rate-calculator",
  name: "Incident Rate Calculator",
  seoTitle: "LTIFR and TRIR Calculator: Incident and Severity Rate",
  description:
    "Work out LTIFR, TRIR, severity rate and DART from man-hours and injuries, per million or 200,000 hours, and see how much of a change may be chance.",
  tagline: "LTIFR, TRIR and severity rate from man-hours.",
  category: "petroleum",
  group: "gas-and-safety",
  audiences: ["oil-and-gas-teams", "students"],
  keywords: [
    "ltifr calculator",
    "trir calculator",
    "severity rate calculation",
    "frequency rate safety formula",
    "man hours calculation safety",
    "is 3786 frequency rate",
    "lost time injury frequency rate",
    "dart rate calculator",
    "fatal accident rate",
    "monthly hse report calculation",
  ],
  icon: HardHat,
  related: [
    "control-chart-maker",
    "attendance-calculator",
    "working-days-calculator",
    "hydrotest-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
