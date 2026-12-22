import { ChartNoAxesColumn } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "average-calculator",
  name: "Average Calculator",
  seoTitle: "Average Calculator: Mean, Median, Mode and Weighted Average",
  description:
    "Paste a list to get the mean, median, mode, range, quartiles and standard deviation, or work out a weighted average. Private, in your browser.",
  tagline: "Get the mean, median, mode and spread of any list of numbers.",
  category: "calculators",
  group: "math",
  audiences: ["students", "educators", "data-analysts"],
  keywords: [
    "average calculator",
    "mean calculator",
    "mean median mode calculator",
    "weighted average calculator",
    "standard deviation calculator",
    "median calculator",
    "range calculator",
    "quartile calculator",
    "average marks calculator",
  ],
  icon: ChartNoAxesColumn,
  related: ["percentage-calculator", "number-extractor", "csv-profiler"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
