import { RemoveFormatting } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "fancy-text-remover",
  name: "Fancy Text Remover",
  seoTitle: "Fancy Text Remover: Turn Styled Letters into Plain Text",
  description:
    "Paste text in bold, cursive, bubble or glitch letters and get normal letters back. Keeps accents, emoji and other alphabets. Runs in your browser.",
  tagline: "Turn styled Unicode letters back into normal text.",
  category: "social",
  group: "fancy-text",
  audiences: ["data-analysts", "writers", "developers", "marketers"],
  keywords: [
    "fancy text remover",
    "fancy text to normal text",
    "convert fancy font to normal",
    "unicode to plain text",
    "remove bold unicode text",
    "zalgo text remover",
    "remove strikethrough text",
    "font to normal text converter",
    "normalize unicode text",
  ],
  icon: RemoveFormatting,
  related: [
    "text-cleaner",
    "unicode-inspector",
    "fancy-text-generator",
    "linkedin-text-formatter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
