import { SquareSplitHorizontal } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "video-splitter",
  name: "Video Splitter",
  seoTitle: "Video Splitter: Cut a Video into Equal Parts",
  description:
    "Split a long video into parts of 30 seconds, a minute or any length, into equal pieces, or at your own marks. Fast, without quality loss and without an upload.",
  tagline: "Cut one long video into several shorter files.",
  category: "media",
  group: "video",
  audiences: ["marketers", "educators", "small-business", "students"],
  keywords: [
    "video splitter",
    "split video",
    "cut video into parts",
    "split video into 30 second clips",
    "split video into equal parts",
    "divide video",
    "split mp4",
    "split long video for status",
  ],
  icon: SquareSplitHorizontal,
  related: [
    "merge-videos",
    "video-trimmer",
    "video-compressor",
    "video-converter",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
