import { ThermometerSnowflake } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "mean-kinetic-temperature-calculator",
  name: "Mean Kinetic Temperature Calculator",
  seoTitle: "Mean Kinetic Temperature (MKT) Calculator from Logger CSV",
  description:
    "Get the MKT of a cold chain or warehouse log. Open the CSV of your data logger to see the worst 24 hours or 30 days, peaks and time out of range.",
  tagline: "MKT from your logger file, which stays on your device.",
  category: "chemistry",
  group: "pharma-and-production",
  audiences: ["lab-teams", "students"],
  keywords: [
    "mkt calculator",
    "mean kinetic temperature formula",
    "mkt calculation excel",
    "temperature excursion calculator",
    "cold chain mkt 2-8",
    "usp 1079 mkt",
    "mkt from data logger csv",
    "warehouse temperature mapping mkt",
    "activation energy 83.144",
  ],
  icon: ThermometerSnowflake,
  related: [
    "temperature-converter",
    "control-chart-maker",
    "average-calculator",
    "batch-formula-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
