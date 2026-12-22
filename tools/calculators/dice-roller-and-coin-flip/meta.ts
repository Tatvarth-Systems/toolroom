import { Dices } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "dice-roller-and-coin-flip",
  name: "Dice Roller and Coin Flip",
  seoTitle: "Dice Roller and Coin Flip: Roll d4 to d100 Online",
  description:
    "Roll up to 20 dice at once, from d4 to d100, or flip up to 100 coins and see the count of heads and tails. Fair, quick and free in your browser.",
  tagline: "Roll any dice or flip a coin, fairly.",
  category: "calculators",
  group: "random",
  audiences: ["students", "educators"],
  keywords: [
    "dice roller",
    "roll a dice",
    "coin flip",
    "flip a coin",
    "heads or tails",
    "d20 roller",
    "virtual dice",
    "toss a coin",
    "ludo dice online",
  ],
  icon: Dices,
  related: ["random-number-generator", "random-picker", "stopwatch"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
