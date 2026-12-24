import { ScanSearch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "unicode-inspector",
  name: "Unicode Inspector",
  seoTitle: "Invisible Character Detector and Unicode Inspector",
  description:
    "Find invisible characters, zero-width spaces, curly quotes and look-alike letters in any text or code, then remove them with one click. Nothing is uploaded.",
  tagline: "Reveal the hidden characters that break code, searches and logins.",
  category: "developer",
  group: "testers",
  audiences: ["developers"],
  keywords: [
    "invisible character detector",
    "unicode inspector",
    "zero width space remover",
    "remove hidden characters",
    "non-breaking space",
    "unicode character finder",
    "smart quotes to straight quotes",
    "homoglyph detector",
    "hidden text detector",
  ],
  icon: ScanSearch,
  related: [
    "fancy-text-remover",
    "string-escaper",
    "diff-checker",
    "text-to-binary",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-24",
  status: "stable",
});
