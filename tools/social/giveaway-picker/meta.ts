import { Gift } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "giveaway-picker",
  name: "Giveaway Picker",
  seoTitle: "Giveaway Winner Picker: Draw From Comments, Fairly",
  description:
    "Paste comments, set your rules and draw giveaway winners at random. Each draw gets a code, so that anybody with the list can check it. No login.",
  tagline: "Paste comments, set the rules, and draw winners others can check.",
  category: "social",
  group: "creators",
  audiences: ["marketers", "small-business"],
  keywords: [
    "giveaway picker",
    "comment picker",
    "giveaway winner picker",
    "instagram giveaway picker",
    "youtube comment picker",
    "random comment picker",
    "pick a winner from comments",
    "facebook giveaway picker",
    "raffle winner picker",
    "contest winner generator",
  ],
  icon: Gift,
  related: [
    "random-picker",
    "engagement-rate-calculator",
    "instagram-caption-formatter",
    "quote-image-maker",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
