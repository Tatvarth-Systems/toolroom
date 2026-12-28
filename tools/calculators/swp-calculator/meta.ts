import { HandCoins } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "swp-calculator",
  name: "SWP Calculator",
  seoTitle: "SWP Calculator: How Long Will Your Money Last?",
  description:
    "See how long your savings last with a monthly withdrawal that rises each year, or find how much you can take out. Also tests a bad first year.",
  tagline: "Find out how long savings last, or how much you can take a month.",
  category: "calculators",
  group: "savings",
  audiences: ["finance"],
  keywords: [
    "swp calculator",
    "systematic withdrawal plan calculator",
    "swp calculator with inflation",
    "how long will my money last",
    "retirement withdrawal calculator",
    "monthly withdrawal calculator",
    "swp for monthly income",
    "safe withdrawal amount",
  ],
  icon: HandCoins,
  related: [
    "sip-calculator",
    "nps-calculator",
    "inflation-calculator",
    "fd-rd-calculator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-28",
  status: "stable",
});
