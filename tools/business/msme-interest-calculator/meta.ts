import { CalendarClock } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "msme-interest-calculator",
  name: "MSME Interest Calculator",
  seoTitle: "MSME Delayed Payment Interest Calculator (45 Days)",
  description:
    "Work out interest on a late payment to a micro or small enterprise under the MSMED Act, at three times the RBI Bank Rate with a month-by-month schedule.",
  tagline: "Find the interest a late-paying buyer owes your small business.",
  category: "business",
  group: "tax",
  audiences: ["small-business", "finance"],
  keywords: [
    "msme interest calculator",
    "msme delayed payment interest calculator",
    "msmed act interest calculator",
    "section 16 msmed act interest",
    "msme 45 days payment rule",
    "three times bank rate interest",
    "rbi bank rate history",
    "msme samadhaan interest calculation",
    "late payment interest india",
  ],
  icon: CalendarClock,
  related: [
    "purchase-order-generator",
    "tds-calculator",
    "gst-calculator",
    "uk-late-payment-interest-calculator",
  ],
  addedAt: "2026-12-17",
  updatedAt: "2026-12-17",
  status: "stable",
});
