import { Languages } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "csv-encoding-fixer",
  name: "CSV Encoding Fixer",
  seoTitle: "Fix CSV Encoding: ₹, Hindi and Accents in Excel",
  description:
    "Fix garbled characters like Ã©, â‚¹ or ???? in a CSV. Detect the encoding, repair mojibake and save as UTF-8 that Excel opens correctly. In your browser.",
  tagline:
    "Fix rupee signs, Hindi and accents that turn into Ã© or ? when a CSV opens in Excel.",
  category: "data",
  group: "cleanup",
  audiences: ["data-analysts", "small-business", "developers"],
  keywords: [
    "fix csv encoding",
    "csv utf-8 excel",
    "excel shows strange characters csv",
    "rupee symbol not showing in excel",
    "hindi text garbled in excel",
    "fix mojibake",
    "convert csv to utf-8",
  ],
  icon: Languages,
  related: ["csv-cleaner", "csv-validator", "csv-delimiter-converter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
