import { Scissors } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "zip-splitter",
  name: "ZIP Splitter",
  seoTitle: "Split a ZIP File into Smaller ZIPs for Email",
  description:
    "Divide files, a folder or a large ZIP into several smaller ZIPs that fit into an email. Each part opens on its own, with no joining and no upload.",
  tagline: "Too big to email? Get several ZIPs that each open on their own.",
  category: "files",
  group: "archives",
  audiences: ["small-business", "students"],
  keywords: [
    "zip splitter",
    "split zip file",
    "split zip into parts",
    "zip too large to email",
    "split large zip online",
    "divide zip file",
    "send large files by email",
    "split zip for gmail",
    "zip 25mb parts",
  ],
  icon: Scissors,
  related: ["zip-creator", "zip-extractor", "compress-pdf", "image-compressor"],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
