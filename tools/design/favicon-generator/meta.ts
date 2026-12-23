import { AppWindow } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "favicon-generator",
  name: "Favicon Generator",
  seoTitle: "Favicon Generator: From Letters, Emoji or a Logo",
  description:
    "Make a favicon from letters, an emoji or your logo. See it in light and dark tabs, then save the ICO, PNG and Apple icons with the HTML to paste.",
  tagline: "Every file your site needs, and none it doesn't.",
  category: "design",
  group: "svg-and-icons",
  audiences: ["designers", "developers", "small-business"],
  keywords: [
    "favicon generator",
    "favicon maker",
    "ico converter",
    "png to ico",
    "emoji favicon",
    "apple touch icon",
    "site icon",
    "favicon from text",
    "favicon.ico",
  ],
  icon: AppWindow,
  related: [
    "app-icon-generator",
    "svg-to-png",
    "svg-optimizer",
    "contrast-checker",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
