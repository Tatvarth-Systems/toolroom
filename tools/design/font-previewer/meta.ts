import { BookType } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "font-previewer",
  name: "Font Previewer",
  seoTitle: "Font Previewer: Test Font Files and Pairings",
  description:
    "Open TTF, OTF, WOFF or WOFF2 files and see them as heading and body text. Adjust variable fonts, spot missing characters and copy the CSS.",
  tagline: "Try fonts without installing them.",
  category: "design",
  group: "typography",
  audiences: ["designers", "developers", "marketers"],
  keywords: [
    "font previewer",
    "font viewer online",
    "test font file",
    "font pairing",
    "variable font tester",
    "ttf viewer",
    "woff2 viewer",
    "open otf file",
    "font tester",
  ],
  icon: BookType,
  related: [
    "type-scale-generator",
    "contrast-checker",
    "text-shadow-generator",
    "px-to-rem-converter",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
