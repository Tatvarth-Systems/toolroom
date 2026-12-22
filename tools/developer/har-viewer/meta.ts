import { ChartGantt } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "har-viewer",
  name: "HAR Viewer",
  seoTitle: "HAR File Viewer: Open, Search and Clean HAR Files",
  description:
    "Open a HAR file in your browser, find slow and failed requests and save a copy with cookies and tokens removed before you share it. Nothing is uploaded.",
  tagline:
    "See what went wrong in a recorded page load, and clean it before sharing.",
  category: "developer",
  group: "web",
  audiences: ["developers"],
  keywords: [
    "har viewer",
    "har file viewer",
    "open har file",
    "har analyzer",
    "har file sanitizer",
    "network log viewer",
    "har file cookies",
    "view har online",
    "http archive",
  ],
  icon: ChartGantt,
  related: ["curl-converter", "http-status-codes", "user-agent-parser"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
