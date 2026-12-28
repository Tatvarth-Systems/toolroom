import { Flame } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "inflation-calculator",
  name: "Inflation Calculator",
  seoTitle: "Inflation Calculator: Future Cost and Real Return",
  description:
    "See what today's prices will be in future, what future money is worth now, and what your return is after inflation. You choose the inflation rate.",
  tagline: "See what inflation does to prices, savings and returns.",
  category: "calculators",
  group: "finance",
  audiences: ["finance", "students"],
  keywords: [
    "inflation calculator",
    "future cost calculator",
    "future value of money",
    "purchasing power calculator",
    "real rate of return",
    "value of 1 crore after 20 years",
    "education cost calculator",
    "inflation adjusted return",
  ],
  icon: Flame,
  related: [
    "sip-calculator",
    "compound-interest-calculator",
    "fd-rd-calculator",
    "swp-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
