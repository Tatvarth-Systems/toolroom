import { FileSearch2 } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "pdf-inspector",
  name: "PDF Inspector",
  seoTitle: "PDF Inspector: Fonts, Page Size, Security",
  description:
    "Check a PDF for fonts, page sizes, version, encryption, limits, links, scripts and attached files, and save the attachments. Free, with no upload.",
  tagline: "Look inside a PDF before you print it, send it or trust it.",
  category: "pdf",
  group: "inspect",
  audiences: ["designers", "developers", "small-business"],
  keywords: [
    "pdf inspector",
    "pdf checker",
    "check pdf fonts",
    "what size is my pdf page",
    "pdf version checker",
    "extract attachments from pdf",
    "check pdf security",
    "pdf preflight online",
  ],
  icon: FileSearch2,
  related: ["pdf-size-analyzer", "pdf-metadata-editor", "compare-pdf"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
