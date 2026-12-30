import { HandCoins } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "tds-calculator",
  name: "TDS Calculator",
  seoTitle: "TDS Calculator 2026-27 with New Section 393 Rates",
  description:
    "Find how much TDS to deduct on contractor, professional, rent, commission and other payments in 2026-27. Checks the limit and shows old and new sections.",
  tagline: "See if TDS applies, how much to deduct and what to pay.",
  category: "business",
  group: "tax",
  audiences: ["small-business", "finance"],
  keywords: [
    "tds calculator",
    "tds calculator 2026-27",
    "section 393 tds",
    "194c tds calculator",
    "194j tds calculator",
    "tds on rent calculator",
    "tds on professional fees",
    "tds rate chart 2026-27",
    "tds without pan",
    "tds on commission",
  ],
  icon: HandCoins,
  related: [
    "income-tax-calculator",
    "commission-calculator",
    "gst-calculator",
    "msme-interest-calculator",
    "gstin-validator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-30",
  status: "stable",
});
