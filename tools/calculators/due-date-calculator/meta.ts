import { Baby } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "due-date-calculator",
  name: "Pregnancy Due Date Calculator",
  seoTitle: "Pregnancy Due Date Calculator: LMP, IVF or Ultrasound",
  description:
    "Estimate your due date from your last period, conception, IVF transfer or a scan, and see how many weeks pregnant you are. Private: nothing is stored.",
  tagline: "Estimate a due date and see how far along you are.",
  category: "calculators",
  group: "health",
  audiences: ["students"],
  keywords: [
    "due date calculator",
    "pregnancy due date calculator",
    "how many weeks pregnant am i",
    "lmp calculator",
    "ivf due date calculator",
    "edd calculator",
    "pregnancy week calculator",
    "due date from ultrasound",
  ],
  icon: Baby,
  related: ["bmi-calculator", "calorie-calculator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
