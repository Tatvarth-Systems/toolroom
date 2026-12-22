import { Calculator } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "scientific-calculator",
  name: "Scientific Calculator",
  seoTitle: "Scientific Calculator Online with Trig, Logs and History",
  description:
    "A scientific calculator with sin, cos, tan, logs, powers, roots, factorials and nCr. Type the whole sum, see it update and reuse old answers.",
  tagline:
    "Type a whole sum, use trig, logs and powers, and reuse old answers.",
  category: "calculators",
  group: "math",
  audiences: ["students", "educators", "developers"],
  keywords: [
    "scientific calculator",
    "online calculator",
    "sin cos tan calculator",
    "log calculator",
    "ln calculator",
    "exponent calculator",
    "factorial calculator",
    "ncr calculator",
    "square root calculator",
    "calculator with history",
  ],
  icon: Calculator,
  related: [
    "fraction-calculator",
    "percentage-calculator",
    "number-base-converter",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
