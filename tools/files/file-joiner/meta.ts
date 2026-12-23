import { Combine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "file-joiner",
  name: "File Joiner",
  seoTitle: "File Joiner: Join .001 .002 Files Online",
  description:
    "Join .001, .002 and .003 parts into the original file. Finds the order, warns about missing parts and checks the result. No software and no upload.",
  tagline: "Got .001 and .002 files? Put them together again.",
  category: "files",
  group: "split-and-compare",
  audiences: ["students", "developers"],
  keywords: [
    "file joiner",
    "join 001 files",
    "how to open 001 file",
    "merge split files",
    "combine file parts",
    "join files online",
    "open .001 .002 files",
    "file merger parts",
    "001 file joiner",
  ],
  icon: Combine,
  related: ["file-splitter", "archive-extractor", "merge-pdf", "csv-merger"],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
