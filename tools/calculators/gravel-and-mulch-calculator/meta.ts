import { Shovel } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "gravel-and-mulch-calculator",
  name: "Gravel and Mulch Calculator",
  seoTitle: "Gravel and Mulch Calculator: Cubic Yards, Tons, Bags",
  description:
    "Work out how much gravel, mulch, topsoil or sand to order. Get cubic yards or metres, tons or tonnes, bags and cost for beds, paths and driveways.",
  tagline: "Turn an area and a depth into yards, tons and bags.",
  category: "calculators",
  group: "home",
  audiences: ["small-business"],
  keywords: [
    "gravel calculator",
    "mulch calculator",
    "how much gravel do i need",
    "how much mulch do i need",
    "cubic yards calculator",
    "topsoil calculator",
    "sand calculator",
    "gravel calculator tons",
    "bags of mulch in a yard",
    "driveway gravel calculator",
    "gravel calculator m3 tonnes",
  ],
  icon: Shovel,
  related: [
    "concrete-calculator",
    "square-footage-calculator",
    "area-converter",
    "volume-converter",
  ],
  addedAt: "2026-12-29",
  updatedAt: "2026-12-30",
  status: "stable",
});
