import { ChartPie } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pdf-size-analyzer",
  name: "PDF Size Analyzer",
  seoTitle: "Why Is My PDF So Large? PDF Size Analyzer",
  description:
    "See what makes a PDF large: pictures, fonts, attachments or leftovers, with the heaviest pages and what would help. The file stays on your device.",
  tagline: "See what takes the space in a PDF, page by page.",
  category: "pdf",
  group: "compress",
  audiences: ["small-business", "designers", "developers", "marketers"],
  keywords: [
    "why is my pdf so large",
    "pdf size analyzer",
    "pdf file size too big",
    "what is taking space in pdf",
    "audit pdf space usage",
    "pdf heaviest pages",
  ],
  icon: ChartPie,
  related: [
    "compress-pdf",
    "compress-pdf-to-size",
    "split-pdf",
    "pdf-inspector",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
