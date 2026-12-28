import { Vault } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "fd-rd-calculator",
  name: "FD and RD Calculator",
  seoTitle: "FD and RD Calculator: Maturity Amount and Interest",
  description:
    "Find the maturity amount of a fixed or recurring deposit in years, months or days, with quarterly compounding as Indian banks do it, or monthly payouts.",
  tagline: "Work out what a fixed or recurring deposit pays at maturity.",
  category: "calculators",
  group: "finance",
  audiences: ["finance"],
  keywords: [
    "fd calculator",
    "rd calculator",
    "fixed deposit calculator",
    "recurring deposit calculator",
    "fd interest calculator",
    "fd maturity calculator",
    "fd monthly interest calculator",
    "444 days fd",
    "quarterly compounding",
  ],
  icon: Vault,
  related: [
    "epf-calculator",
    "compound-interest-calculator",
    "sip-calculator",
    "tds-calculator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
