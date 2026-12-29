import { BriefcaseBusiness } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "uk-redundancy-pay-calculator",
  name: "UK Redundancy Pay Calculator",
  seoTitle: "Redundancy Pay Calculator UK 2026/27: Statutory Pay",
  description:
    "Work out statutory redundancy pay and notice pay from your age, years in the job and weekly pay. Great Britain and Northern Ireland limits for 2026/27.",
  tagline: "Find out what you are owed if your job goes.",
  category: "country-tools",
  group: "united-kingdom",
  audiences: ["job-seekers", "hr-teams", "small-business"],
  keywords: [
    "redundancy pay calculator",
    "statutory redundancy pay",
    "redundancy calculator uk",
    "how much redundancy will i get",
    "redundancy pay 2026",
    "redundancy notice pay",
    "redundancy pay northern ireland",
    "is redundancy pay taxed",
    "redundancy after 2 years",
  ],
  icon: BriefcaseBusiness,
  related: [
    "uk-take-home-pay-calculator",
    "uk-holiday-entitlement-calculator",
    "date-difference-calculator",
    "hourly-to-salary-calculator",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-29",
  status: "stable",
  country: "GB",
});
