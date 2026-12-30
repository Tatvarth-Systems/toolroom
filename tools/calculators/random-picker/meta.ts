import { Dices } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "random-picker",
  name: "Random Picker",
  seoTitle: "Random Name Picker: Pick Winners or Make Random Teams",
  description:
    "Pick random winners from a list of names, with backups, or split people into random teams. Fair, no repeats, and nothing leaves your browser.",
  tagline: "Pick names at random or split a class into teams, fairly.",
  category: "calculators",
  group: "random",
  audiences: ["educators", "marketers", "small-business", "students"],
  keywords: [
    "random name picker",
    "random picker",
    "pick names from a list",
    "random team generator",
    "random group generator",
    "pick a random name",
    "lucky draw online",
    "random winner generator",
  ],
  icon: Dices,
  related: [
    "giveaway-picker",
    "remove-duplicate-lines",
    "sort-lines",
    "random-string-generator",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
