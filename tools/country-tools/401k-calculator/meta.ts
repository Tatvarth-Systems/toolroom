import { PiggyBank } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "401k-calculator",
  name: "401(k) Calculator",
  seoTitle: "401(k) Calculator with Employer Match and 2027 Limits",
  description:
    "See what your 401(k) could be worth at retirement, how much your employer's match adds, and whether you stay under the IRS limit for 2027.",
  tagline: "See what your 401(k) could grow to, and if you get the full match.",
  category: "country-tools",
  group: "united-states",
  audiences: ["finance", "hr-teams"],
  keywords: [
    "401k calculator",
    "401k calculator with match",
    "401k growth calculator",
    "401k contribution limit 2027",
    "employer match calculator",
    "retirement calculator",
    "401k catch up 2027",
    "how much should i put in my 401k",
    "403b calculator",
  ],
  icon: PiggyBank,
  related: [
    "us-paycheck-calculator",
    "compound-interest-calculator",
    "inflation-calculator",
    "cagr-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
  country: "US",
});
