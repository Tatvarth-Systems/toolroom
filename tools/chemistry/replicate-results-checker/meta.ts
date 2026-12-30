import { CopyCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "replicate-results-checker",
  name: "Replicate Results Checker",
  seoTitle: "Replicate Results Checker: RSD, Grubbs and Dixon Tests",
  description:
    "Do your duplicates agree? Compare them with the repeatability limit, get mean, RSD and RPD, and test for an outlier with Grubbs and Dixon.",
  tagline: "Find out if repeated results agree, and if one is an outlier.",
  category: "chemistry",
  group: "lab-quality",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "rsd calculator",
    "duplicate analysis calculator",
    "grubbs test calculator",
    "dixon q test calculator",
    "repeatability limit calculator",
    "relative percent difference",
    "outlier test lab results",
    "critical range iso 5725",
    "triplicate results mean and sd",
  ],
  icon: CopyCheck,
  related: [
    "control-chart-maker",
    "measurement-uncertainty-calculator",
    "titration-calculator",
    "average-calculator",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
