import { Shuffle } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "random-number-generator",
  name: "Random Number Generator",
  seoTitle: "Random Number Generator: Pick Numbers, No Repeats",
  description:
    "Draw one random number or up to 1,000 from any range, with or without repeats, and copy the list. Uses your browser's secure random numbers.",
  tagline: "Draw one number or many, with or without repeats.",
  category: "calculators",
  group: "random",
  audiences: ["educators", "students"],
  keywords: [
    "random number generator",
    "random number picker",
    "random number 1 to 100",
    "random number 1 to 10",
    "number generator no repeats",
    "rng",
    "lucky number generator",
    "random roll number",
  ],
  icon: Shuffle,
  related: [
    "dice-roller-and-coin-flip",
    "random-picker",
    "random-string-generator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
