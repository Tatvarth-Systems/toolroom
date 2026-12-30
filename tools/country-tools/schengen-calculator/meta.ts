import { Plane } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "schengen-calculator",
  name: "Schengen Calculator",
  seoTitle: "Schengen Calculator: Count Your 90/180 Days",
  description:
    "Enter past trips and see how many of your 90 days are left, the last day you may stay and when you can come back. Your dates stay on your device.",
  tagline: "See how long you can stay in Europe, and when you can return.",
  category: "country-tools",
  group: "europe",
  audiences: ["students", "hr-teams"],
  keywords: [
    "schengen calculator",
    "90/180 day rule",
    "90 180 calculator",
    "schengen days left",
    "schengen visa calculator",
    "how long can i stay in europe",
    "short stay calculator",
    "schengen overstay",
    "days in schengen",
  ],
  icon: Plane,
  related: [
    "date-difference-calculator",
    "time-zone-converter",
    "working-days-calculator",
    "printable-calendar",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
});
