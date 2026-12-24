import { ArrowRightLeft } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "reverse-text",
  name: "Reverse Text",
  seoTitle: "Reverse Text: Backwards Text, Word Order and Line Order",
  description:
    "Write text backwards, reverse the order of words or lines, or flip the letters in each word. Emoji-safe, with a palindrome check. In your browser.",
  tagline: "Write text backwards, or reverse the order of its words or lines.",
  category: "text",
  group: "lines-and-lists",
  audiences: ["students", "educators", "developers", "writers"],
  keywords: [
    "reverse text",
    "backwards text generator",
    "reverse words",
    "reverse line order",
    "flip text backwards",
    "reverse a string",
    "palindrome checker",
    "write backwards",
  ],
  icon: ArrowRightLeft,
  related: [
    "upside-down-text-generator",
    "sort-lines",
    "case-converter",
    "text-to-binary",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-24",
  status: "stable",
});
