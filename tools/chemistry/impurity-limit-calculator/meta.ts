import { ShieldAlert } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "impurity-limit-calculator",
  name: "Impurity Limit Calculator",
  seoTitle: "Nitrosamine and Residual Solvent Limit Calculator (ppm)",
  description:
    "Turn an acceptable intake into a ppm limit for your daily dose: NDMA, NDEA and CPCA categories, 63 residual solvents of ICH Q3C, or any limit of your own.",
  tagline: "Nitrosamine and solvent limits in ppm for your dose.",
  category: "chemistry",
  group: "pharma-and-production",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "nitrosamine limit calculation ppm",
    "ndma limit ppm calculation",
    "residual solvents limits ich q3c",
    "acceptable intake to ppm",
    "cpca category limits",
    "ich q3c option 2 calculation",
    "ndea acceptable intake",
    "ttc 1.5 \u00b5g per day calculation",
    "class 2 solvents limit ppm",
  ],
  icon: ShieldAlert,
  related: [
    "hplc-assay-calculator",
    "system-suitability-calculator",
    "concentration-converter",
    "result-rounding-and-limit-checker",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
