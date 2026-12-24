import { ALargeSmall } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "small-text-generator",
  name: "Small Text Generator",
  seoTitle: "Small Text Generator: Small Caps and Superscript",
  description:
    "Make tiny text from normal letters: small capitals, raised letters like ᵗʰⁱˢ and lowered ones like ₜₕᵢₛ. Shows which letters are missing. Copy and paste.",
  tagline: "Small capitals, raised and lowered letters to copy.",
  category: "social",
  group: "fancy-text",
  audiences: ["students", "marketers", "educators"],
  keywords: [
    "small text generator",
    "tiny text generator",
    "small caps generator",
    "superscript generator",
    "subscript generator",
    "small letters copy and paste",
    "superscript letters",
    "small capital letters",
    "mini font",
  ],
  icon: ALargeSmall,
  related: [
    "fancy-text-generator",
    "case-converter",
    "unicode-inspector",
    "strikethrough-text-generator",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
