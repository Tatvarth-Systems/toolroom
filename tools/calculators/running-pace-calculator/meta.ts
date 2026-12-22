import { Timer } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "running-pace-calculator",
  name: "Running Pace Calculator",
  seoTitle: "Running Pace Calculator: Pace, Finish Time and Splits",
  description:
    "Find your pace per km or mile, your finish time or your distance, with even splits, treadmill speed and predicted 5K, 10K and marathon times.",
  tagline: "Work out pace, finish time and splits for any run.",
  category: "calculators",
  group: "health",
  audiences: ["students"],
  keywords: [
    "running pace calculator",
    "pace calculator",
    "pace per km calculator",
    "marathon pace calculator",
    "half marathon pace calculator",
    "5k pace calculator",
    "race time predictor",
    "min per km to km per hour",
  ],
  icon: Timer,
  related: ["speed-converter", "calorie-calculator", "length-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
