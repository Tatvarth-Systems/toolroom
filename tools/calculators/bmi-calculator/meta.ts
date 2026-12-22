import { Scale } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "bmi-calculator",
  name: "BMI Calculator",
  seoTitle: "BMI Calculator for Adults: Indian and WHO Ranges",
  description:
    "Check your BMI in cm and kg or feet and pounds, with both South Asian and WHO ranges, and see the healthy weight range for your height.",
  tagline: "Check your BMI and the healthy weight for your height.",
  category: "calculators",
  group: "health",
  audiences: ["students"],
  keywords: [
    "bmi calculator",
    "body mass index calculator",
    "bmi calculator india",
    "bmi calculator in kg and cm",
    "bmi chart",
    "healthy weight for height",
    "bmi calculator feet and pounds",
    "asian bmi calculator",
  ],
  icon: Scale,
  related: [
    "calorie-calculator",
    "running-pace-calculator",
    "weight-converter",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
