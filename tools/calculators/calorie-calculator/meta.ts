import { Flame } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "calorie-calculator",
  name: "Calorie Calculator",
  seoTitle: "Calorie Calculator: BMR, Daily Calories and Weight Goals",
  description:
    "Estimate the calories you need each day from your age, height, weight and activity, with your BMR and amounts for losing or gaining weight slowly.",
  tagline: "Estimate the calories you need in a day, and for your goal.",
  category: "calculators",
  group: "health",
  audiences: ["students"],
  keywords: [
    "calorie calculator",
    "bmr calculator",
    "tdee calculator",
    "daily calorie needs",
    "maintenance calories calculator",
    "calories to lose weight",
    "mifflin st jeor calculator",
    "calorie deficit calculator",
  ],
  icon: Flame,
  related: ["bmi-calculator", "running-pace-calculator", "energy-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
