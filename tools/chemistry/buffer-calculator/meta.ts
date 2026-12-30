import { Droplets } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "buffer-calculator",
  name: "Buffer Calculator",
  seoTitle: "Buffer Calculator: Phosphate, Acetate, Tris, Citrate",
  description:
    "Get a buffer recipe for the pH you want: grams of each salt for phosphate, acetate, citrate, Tris and eight more, at your temperature.",
  tagline: "Grams of each salt for the pH, strength and temperature you need.",
  category: "chemistry",
  group: "solutions",
  audiences: ["lab-teams", "students", "educators"],
  keywords: [
    "buffer calculator",
    "phosphate buffer calculator",
    "buffer preparation calculator",
    "tris buffer calculator",
    "acetate buffer preparation",
    "citrate buffer recipe",
    "henderson hasselbalch calculator",
    "ph 7.4 phosphate buffer",
    "ammonia buffer ph 10",
    "tris ph temperature",
  ],
  icon: Droplets,
  related: [
    "molarity-calculator",
    "dilution-calculator",
    "molar-mass-calculator",
    "concentration-converter",
  ],
  addedAt: "2026-12-30",
  updatedAt: "2026-12-30",
  status: "stable",
});
