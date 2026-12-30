import { PiggyBank } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "ppf-calculator",
  name: "PPF Calculator",
  seoTitle: "PPF Calculator: Balance After 15, 20, 25 or 30 Years",
  description:
    "Work out your PPF balance year by year at 7.1%. Compare paying in April or monthly, add your current balance and see what 5-year extensions bring.",
  tagline: "See what a PPF account grows to, and what paying late costs.",
  category: "calculators",
  group: "savings",
  audiences: ["finance"],
  keywords: [
    "ppf calculator",
    "ppf calculator monthly",
    "ppf interest calculator",
    "ppf maturity calculator",
    "ppf extension calculator",
    "ppf calculator 15 years",
    "public provident fund calculator",
    "ppf 5th of month rule",
  ],
  icon: PiggyBank,
  related: [
    "epf-calculator",
    "fd-rd-calculator",
    "sip-calculator",
    "nps-calculator",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
