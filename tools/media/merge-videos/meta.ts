import { Combine } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "merge-videos",
  name: "Merge Videos",
  seoTitle: "Merge Videos: Join Clips into One, No Watermark",
  description:
    "Join several clips into one video. Put them in order, mix upright and wide ones, add a fade and save. Alike clips are joined without quality loss, no upload.",
  tagline: "Join several clips into one video, in the order you like.",
  category: "media",
  group: "video",
  audiences: ["marketers", "educators", "small-business", "students"],
  keywords: [
    "merge videos",
    "combine videos",
    "join video clips",
    "video merger",
    "merge mp4 files",
    "put videos together",
    "join videos without losing quality",
    "combine clips into one video",
  ],
  icon: Combine,
  related: [
    "video-splitter",
    "video-trimmer",
    "add-audio-to-video",
    "video-resizer",
  ],
  addedAt: "2026-12-24",
  updatedAt: "2026-12-24",
  status: "stable",
});
