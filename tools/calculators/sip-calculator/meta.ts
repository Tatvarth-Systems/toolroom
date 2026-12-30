import { Sprout } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "sip-calculator",
  name: "SIP Calculator",
  seoTitle: "SIP Calculator with Step-Up, Goal and Inflation",
  description:
    "Estimate what a monthly SIP could grow to, add a yearly step-up, or work back from a goal to the SIP you need. Also shows today's value after inflation.",
  tagline: "Plan a monthly SIP, or find the SIP that reaches your goal.",
  category: "calculators",
  group: "savings",
  audiences: ["finance"],
  keywords: [
    "sip calculator",
    "step up sip calculator",
    "mutual fund sip calculator",
    "sip goal calculator",
    "1 crore sip calculator",
    "sip return calculator",
    "monthly investment calculator",
    "sip with inflation",
  ],
  icon: Sprout,
  related: [
    "compound-interest-calculator",
    "cagr-calculator",
    "inflation-calculator",
    "swp-calculator",
    "xirr-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-30",
  status: "stable",
});
