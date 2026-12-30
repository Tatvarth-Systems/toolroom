import { Target } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "compress-pdf-to-size",
  name: "Compress PDF to Size",
  seoTitle: "Compress PDF to 100 KB, 200 KB, 1 MB or Any Size",
  description:
    "Type the limit, such as 100 KB, 200 KB or 2 MB, and get the best looking PDF that stays below it. Runs in your browser, with no upload and no sign-up.",
  tagline: "Type a limit in KB or MB and get the best quality that fits.",
  category: "pdf",
  group: "compress",
  audiences: [
    "students",
    "marketers",
    "small-business",
    "finance",
    "job-seekers",
  ],
  keywords: [
    "compress pdf to 100kb",
    "compress pdf to 200kb",
    "compress pdf to 500kb",
    "compress pdf to 1mb",
    "reduce pdf size in kb",
    "pdf size reducer for online form",
  ],
  icon: Target,
  related: ["compress-pdf", "split-pdf", "pdf-size-analyzer"],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
